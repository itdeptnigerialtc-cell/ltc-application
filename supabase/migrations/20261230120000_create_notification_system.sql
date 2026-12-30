
-- LTC App: Notification system foundation
-- This migration creates in-app notifications and push subscriptions.
-- It does not send push messages yet.

-- 1. Notifications
CREATE TABLE IF NOT EXISTS public.notifications (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    type text NOT NULL CHECK (
        type IN (
            'application_invited',
            'application_updates_requested',
            'application_declined',
            'interview_booked'
        )
    ),
    title text NOT NULL,
    body text NOT NULL,
    target_url text NOT NULL DEFAULT '/candidate/dashboard',
    metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    read_at timestamptz,
    CONSTRAINT notifications_metadata_object
        CHECK (jsonb_typeof(metadata) = 'object')
);

CREATE INDEX IF NOT EXISTS notifications_user_created_idx
    ON public.notifications (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS notifications_user_unread_idx
    ON public.notifications (user_id, created_at DESC)
    WHERE read_at IS NULL;


-- 2. Push subscriptions
CREATE TABLE IF NOT EXISTS public.push_subscriptions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    endpoint text NOT NULL UNIQUE,
    p256dh text NOT NULL,
    auth text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS push_subscriptions_user_idx
    ON public.push_subscriptions (user_id);


-- 3. Enable Row Level Security
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.push_subscriptions ENABLE ROW LEVEL SECURITY;


-- 4. Notification access policies
DROP POLICY IF EXISTS "Users can read their own notifications"
    ON public.notifications;

CREATE POLICY "Users can read their own notifications"
    ON public.notifications
    FOR SELECT
    TO authenticated
    USING (user_id = (SELECT auth.uid()));


DROP POLICY IF EXISTS "Users can update their own notification read status"
    ON public.notifications;

CREATE POLICY "Users can update their own notification read status"
    ON public.notifications
    FOR UPDATE
    TO authenticated
    USING (user_id = (SELECT auth.uid()))
    WITH CHECK (user_id = (SELECT auth.uid()));


-- Users may only read and manage their own device subscriptions.
DROP POLICY IF EXISTS "Users can read their own push subscriptions"
    ON public.push_subscriptions;

CREATE POLICY "Users can read their own push subscriptions"
    ON public.push_subscriptions
    FOR SELECT
    TO authenticated
    USING (user_id = (SELECT auth.uid()));


DROP POLICY IF EXISTS "Users can register their own push subscriptions"
    ON public.push_subscriptions;

CREATE POLICY "Users can register their own push subscriptions"
    ON public.push_subscriptions
    FOR INSERT
    TO authenticated
    WITH CHECK (user_id = (SELECT auth.uid()));


DROP POLICY IF EXISTS "Users can update their own push subscriptions"
    ON public.push_subscriptions;

CREATE POLICY "Users can update their own push subscriptions"
    ON public.push_subscriptions
    FOR UPDATE
    TO authenticated
    USING (user_id = (SELECT auth.uid()))
    WITH CHECK (user_id = (SELECT auth.uid()));


DROP POLICY IF EXISTS "Users can delete their own push subscriptions"
    ON public.push_subscriptions;

CREATE POLICY "Users can delete their own push subscriptions"
    ON public.push_subscriptions
    FOR DELETE
    TO authenticated
    USING (user_id = (SELECT auth.uid()));


-- 5. Restrict what authenticated users can do.
REVOKE ALL ON public.notifications FROM anon, authenticated;
GRANT SELECT ON public.notifications TO authenticated;
GRANT UPDATE (read_at) ON public.notifications TO authenticated;

REVOKE ALL ON public.push_subscriptions FROM anon, authenticated;
GRANT SELECT, INSERT, DELETE ON public.push_subscriptions TO authenticated;
GRANT UPDATE (endpoint, p256dh, auth, updated_at)
    ON public.push_subscriptions TO authenticated;


-- 6. Create notification automatically after an initial review.
CREATE OR REPLACE FUNCTION public.notify_candidate_after_initial_review()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
    candidate_user_id uuid;
    notification_type text;
    notification_title text;
    notification_body text;
BEGIN
    SELECT s.user_id
    INTO candidate_user_id
    FROM public.application_submissions AS s
    WHERE s.id = NEW.submission_id;

    IF candidate_user_id IS NULL THEN
        RETURN NEW;
    END IF;

    CASE NEW.decision
        WHEN 'invite_to_interview' THEN
            notification_type := 'application_invited';
            notification_title := 'Interview invitation';
            notification_body := 'You have a new update about your LTC application. Please sign in to view it.';

        WHEN 'request_updates' THEN
            notification_type := 'application_updates_requested';
            notification_title := 'Application update required';
            notification_body := 'Your LTC application requires your attention. Please sign in to review the requested updates.';

        WHEN 'decline' THEN
            notification_type := 'application_declined';
            notification_title := 'Application status update';
            notification_body := 'There is an update to your LTC application. Please sign in to view it.';

        ELSE
            RETURN NEW;
    END CASE;

    INSERT INTO public.notifications (
        user_id,
        type,
        title,
        body,
        target_url,
        metadata
    )
    VALUES (
        candidate_user_id,
        notification_type,
        notification_title,
        notification_body,
        '/candidate/dashboard',
        jsonb_build_object(
            'submission_id', NEW.submission_id,
            'review_id', NEW.id
        )
    );

    RETURN NEW;
END;
$function$;


DROP TRIGGER IF EXISTS trigger_notify_candidate_after_initial_review
    ON public.admission_initial_reviews;

CREATE TRIGGER trigger_notify_candidate_after_initial_review
AFTER INSERT ON public.admission_initial_reviews
FOR EACH ROW
EXECUTE FUNCTION public.notify_candidate_after_initial_review();


-- 7. Create notification when a new interview booking is confirmed.
CREATE OR REPLACE FUNCTION public.notify_candidate_after_interview_booking()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
    candidate_user_id uuid;
BEGIN
    -- Only notify for confirmed bookings.
    IF NEW.booking_status <> 'scheduled' THEN
        RETURN NEW;
    END IF;

    SELECT s.user_id
    INTO candidate_user_id
    FROM public.application_submissions AS s
    WHERE s.id = NEW.submission_id;

    IF candidate_user_id IS NULL THEN
        RETURN NEW;
    END IF;

    INSERT INTO public.notifications (
        user_id,
        type,
        title,
        body,
        target_url,
        metadata
    )
    VALUES (
        candidate_user_id,
        'interview_booked',
        'Interview time confirmed',
        'Your LTC interview time has been confirmed. Please sign in to view your interview details.',
        '/candidate/dashboard',
        jsonb_build_object(
            'submission_id', NEW.submission_id,
            'booking_id', NEW.id
        )
    );

    RETURN NEW;
END;
$function$;


DROP TRIGGER IF EXISTS trigger_notify_candidate_after_interview_booking
    ON public.application_interview_bookings;

CREATE TRIGGER trigger_notify_candidate_after_interview_booking
AFTER INSERT ON public.application_interview_bookings
FOR EACH ROW
EXECUTE FUNCTION public.notify_candidate_after_interview_booking();


-- Keep the notification-generating functions unavailable to API roles.
REVOKE ALL ON FUNCTION public.notify_candidate_after_initial_review()
    FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION public.notify_candidate_after_interview_booking()
    FROM PUBLIC, anon, authenticated;

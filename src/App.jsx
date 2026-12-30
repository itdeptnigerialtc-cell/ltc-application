import { BrowserRouter } from "react-router-dom";
import AuthProvider from "./context/AuthProvider";
import { NotificationProvider } from "./context/NotificationProvider";
import AppRoutes from "./routes/AppRoutes";
import AppUpdatePrompt from "./components/pwa/AppUpdatePrompt";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <AppRoutes />
          <AppUpdatePrompt />
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
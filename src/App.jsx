import { BrowserRouter } from "react-router-dom";
import AuthProvider from "./context/AuthProvider";
import { NotificationProvider } from "./context/NotificationProvider";
import AppRoutes from "./routes/AppRoutes";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <AppRoutes />
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
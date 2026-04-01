import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import PrivateRoute from "@components/router/PrivateRoute";
import { AppLayout } from "@components/layout";
import SignInForm from "@features/auth/components/SignInForm";
import SignUpForm from "@features/auth/components/SignUpForm";
import { AuthLayout } from "@features/auth/components/layout";
import ConversationList from "@features/conversation/components/ConversationList";


export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Públicas */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<SignInForm />} />
          <Route path="/register" element={<SignUpForm />} />
        </Route>

        {/* Protegidas */}
        <Route element={<PrivateRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/conversations" element={<ConversationList />} />
          </Route>
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
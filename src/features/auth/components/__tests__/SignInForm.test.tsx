import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import SignInForm from "@features/auth/components/SignInForm";

// ─── Mock useSignIn ───────────────────────────────────────────────────────

const mockSignIn = vi.fn();

vi.mock("@features/auth/hooks", () => ({
    useSignIn: () => ({ signIn: mockSignIn, loading: false }),
}));

// ─── Helpers ─────────────────────────────────────────────────────────────

function renderForm() {
    const utils = render(
        <MemoryRouter>
            <SignInForm />
        </MemoryRouter>
    );
    const form = utils.container.querySelector("form")!;
    return { ...utils, form };
}

// ─── Tests ────────────────────────────────────────────────────────────────

describe("SignInForm", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("renders the username and password fields and a submit button", () => {
        renderForm();
        expect(screen.getByLabelText(/usuario/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/contraseña/i)).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /entrar/i })).toBeInTheDocument();
    });

    it("renders a link to the register page", () => {
        renderForm();
        expect(screen.getByRole("link", { name: /registrarse/i })).toHaveAttribute("href", "/register");
    });

    it("shows validation errors when submitted empty", async () => {
        const { form } = renderForm();
        fireEvent.submit(form);

        expect(await screen.findByText(/usuario es obligatorio/i)).toBeInTheDocument();
        expect(await screen.findByText(/contrase.a es obligatoria/i)).toBeInTheDocument();
    });

    it("does not call signIn when validation fails", async () => {
        const { form } = renderForm();
        fireEvent.submit(form);

        await waitFor(() => {
            expect(mockSignIn).not.toHaveBeenCalled();
        });
    });

    it("calls signIn with username and password on valid submit", async () => {
        mockSignIn.mockResolvedValueOnce({ success: true, fieldErrors: {} });
        renderForm();

        await userEvent.type(screen.getByLabelText(/usuario/i), "juanperez");
        await userEvent.type(screen.getByLabelText(/contraseña/i), "secret");
        await userEvent.click(screen.getByRole("button", { name: /entrar/i }));

        await waitFor(() => {
            expect(mockSignIn).toHaveBeenCalledWith({ username: "juanperez", password: "secret" });
        });
    });

    it("clears username error when the user types in the field", async () => {
        const { form } = renderForm();
        fireEvent.submit(form);
        expect(await screen.findByText(/usuario es obligatorio/i)).toBeInTheDocument();

        await userEvent.type(screen.getByLabelText(/usuario/i), "a");
        expect(screen.queryByText(/usuario es obligatorio/i)).not.toBeInTheDocument();
    });

    it("displays backend field errors returned by signIn", async () => {
        mockSignIn.mockResolvedValueOnce({
            success: false,
            fieldErrors: { username: "El usuario no existe" },
        });
        renderForm();

        await userEvent.type(screen.getByLabelText(/usuario/i), "alguien");
        await userEvent.type(screen.getByLabelText(/contraseña/i), "pass");
        await userEvent.click(screen.getByRole("button", { name: /entrar/i }));

        expect(await screen.findByText("El usuario no existe")).toBeInTheDocument();
    });

    it("toggles password visibility when clicking Mostrar", async () => {
        renderForm();
        const passwordInput = screen.getByLabelText(/contraseña/i);
        expect(passwordInput).toHaveAttribute("type", "password");

        await userEvent.click(screen.getByRole("button", { name: /mostrar contrasena/i }));
        expect(passwordInput).toHaveAttribute("type", "text");

        await userEvent.click(screen.getByRole("button", { name: /ocultar contrasena/i }));
        expect(passwordInput).toHaveAttribute("type", "password");
    });
});

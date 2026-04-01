import type { LoginRequest, RegisterRequest } from "@/features/auth/services/types/auth";

type LoginField = keyof LoginRequest;
type RegisterField = keyof RegisterRequest;

export type LoginErrors = Partial<Record<LoginField, string>>;
export type RegisterErrors = Partial<Record<RegisterField, string>>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function trimValue(value: string | undefined) {
    return value?.trim() ?? "";
}

function collapseInnerSpaces(value: string | undefined) {
    return trimValue(value).replace(/\s+/g, " ");
}

function isBlank(value: string | undefined) {
    return !value || value.trim().length === 0;
}

function validateRequiredMin(value: string | undefined, min: number, requiredMessage: string, minMessage: string) {
    if (isBlank(value)) return requiredMessage;
    if (value!.trim().length < min) return minMessage;
    return undefined;
}

function validateRequired(value: string | undefined, requiredMessage: string) {
    if (isBlank(value)) return requiredMessage;
    return undefined;
}

export function validateSignIn(values: LoginRequest): LoginErrors {
    const errors: LoginErrors = {};

    const normalizedUsername = trimValue(values.username);
    const usernameError = validateRequired(normalizedUsername, "El usuario es obligatorio.");
    if (usernameError) errors.username = usernameError;
    if (!usernameError && normalizedUsername.length > 30) {
        errors.username = "El usuario no puede superar 30 caracteres.";
    }

    const passwordError = validateRequired(values.password, "La contrasena es obligatoria.");
    if (passwordError) errors.password = passwordError;

    return errors;
}

export function validateSignUp(values: RegisterRequest): RegisterErrors {
    const errors: RegisterErrors = {};
    const normalizedNombre = collapseInnerSpaces(values.nombre);
    const normalizedApellido = collapseInnerSpaces(values.apellido);
    const normalizedUsername = trimValue(values.username).toLowerCase();
    const normalizedEmail = trimValue(values.email).toLowerCase();

    const nombreError = validateRequiredMin(
        normalizedNombre,
        2,
        "El nombre es obligatorio.",
        "El nombre debe tener al menos 2 caracteres."
    );
    if (nombreError) errors.nombre = nombreError;
    if (!nombreError && normalizedNombre.length > 60) {
        errors.nombre = "El nombre no puede superar 60 caracteres.";
    }

    const apellidoError = validateRequiredMin(
        normalizedApellido,
        2,
        "El apellido es obligatorio.",
        "El apellido debe tener al menos 2 caracteres."
    );
    if (apellidoError) errors.apellido = apellidoError;
    if (!apellidoError && normalizedApellido.length > 60) {
        errors.apellido = "El apellido no puede superar 60 caracteres.";
    }

    if (normalizedEmail && !EMAIL_REGEX.test(normalizedEmail)) {
        errors.email = "Ingresa un email valido.";
    }
    if (!errors.email && normalizedEmail.length > 254) {
        errors.email = "El email no puede superar 254 caracteres.";
    }

    const usernameError = validateRequiredMin(
        normalizedUsername,
        3,
        "El usuario es obligatorio.",
        "El usuario debe tener al menos 3 caracteres."
    );
    if (usernameError) errors.username = usernameError;
    if (!usernameError && normalizedUsername.length > 30) {
        errors.username = "El usuario no puede superar 30 caracteres.";
    }

    const passwordError = validateRequired(values.password, "La contrasena es obligatoria.");
    if (passwordError) errors.password = passwordError;
    if (!passwordError && values.password.length > 72) {
        errors.password = "La contrasena no puede superar 72 caracteres.";
    }

    if (isBlank(values.confirmPassword)) {
        errors.confirmPassword = "Debes confirmar la contrasena.";
    } else if (values.confirmPassword.length > 72) {
        errors.confirmPassword = "La confirmacion no puede superar 72 caracteres.";
    } else if (values.password !== values.confirmPassword) {
        errors.confirmPassword = "Las contrasenas no coinciden.";
    }

    return errors;
}

export function sanitizeRegisterRequest(values: RegisterRequest): RegisterRequest {
    const sanitized: RegisterRequest = {
        nombre: collapseInnerSpaces(values.nombre),
        apellido: collapseInnerSpaces(values.apellido),
        username: trimValue(values.username).toLowerCase(),
        password: values.password,
        confirmPassword: values.confirmPassword,
    };

    const normalizedEmail = trimValue(values.email).toLowerCase();
    if (normalizedEmail) {
        sanitized.email = normalizedEmail;
    }

    return sanitized;
}

export function sanitizeLoginRequest(values: LoginRequest): LoginRequest {
    return {
        username: trimValue(values.username).toLowerCase(),
        password: values.password,
    };
}

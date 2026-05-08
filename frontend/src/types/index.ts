export interface User {
    id: string;
    username: string;
    email: string;
    role: string;
    created_at: string;
}

export interface Secret {
    id: string;
    user_id: string;
    name: string;
    encrypted_value: number[];
    nonce: number[];
    created_at: string;
    updated_at: string;
    environment?: string; // We'll add this soon to the backend
    description?: string;
}

export interface DecryptedSecret {
    decrypted_value: string;
}

export interface AuthResponse {
    token: string;
}

export interface User {
    id: string;
    username: string;
    email: string;
    role: string;
    created_at: string;
}

export interface Project {
    id: string;
    user_id: string;
    name: string;
    description?: string;
    created_at: string;
    updated_at: string;
}

export interface Environment {
    id: string;
    project_id: string;
    name: string;
    description?: string;
    created_at: string;
    updated_at: string;
}

export interface DecryptedKey {
    id: string;
    name: string;
    value: string;
    environment_id?: string;
}

export interface Stats {
    projects: number;
    environments: number;
    secrets: number;
}

export interface AuthResponse {
    token: string;
}

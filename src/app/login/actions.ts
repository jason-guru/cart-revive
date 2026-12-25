'use server';
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const credentials = (formData: FormData): { email: string, password: string } => ({
    email: String(formData.get('email') ?? ''),
    password: String(formData.get('password') ?? '')
})

export async function logIn(formData: FormData) {
    const supabase = await createClient();

    const { error } = await supabase.auth.signInWithPassword(credentials(formData));

    if(error) redirect('/login?error=login');

    redirect('/app');
}

export async function signUp(formData: FormData) {
    const supabase = await createClient();
    const { error } = await supabase.auth.signUp(credentials(formData));
    if (error) redirect('/login?error=signup');
    redirect('/app');
}
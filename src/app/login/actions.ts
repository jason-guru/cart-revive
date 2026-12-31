'use server';
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { logInNotice, signUpNotice, type NoticeCode } from "./notices";

const credentials = (formData: FormData): { email: string, password: string } => ({
    email: String(formData.get('email') ?? ''),
    password: String(formData.get('password') ?? '')
})

function redirectToLogin(notice: NoticeCode): never {
    redirect(`/login?notice=${notice}`);
}

export async function logIn(formData: FormData) {
    const supabase = await createClient();

    const { error } = await supabase.auth.signInWithPassword(credentials(formData));

    if (error) redirectToLogin(logInNotice(error));

    redirect('/app');
}

export async function signUp(formData: FormData) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signUp(credentials(formData));
    if (error) redirectToLogin(signUpNotice(error));
    if (!data.session) redirectToLogin('check_email');
    redirect('/app');
}
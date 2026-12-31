'use client';
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { logIn, signUp } from "./actions";

export function LoginButtons() {
    const { pending, action } = useFormStatus();
    return (
        <>
            <Button type="submit" formAction={logIn} disabled={pending}>
                {pending && action === logIn ? 'Logging in...' : 'Login'}
            </Button>
            <Button type="submit" formAction={signUp} disabled={pending}>
                {pending && action === signUp ? 'Creating account...' : 'SignUp'}
            </Button>
        </>
    );
}

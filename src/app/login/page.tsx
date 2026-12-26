import { Suspense } from "react";
import { Input } from "@/components/ui/input";
import {
  Field,
  FieldLabel,
} from "@/components/ui/field"
import { Button } from "@/components/ui/button";
import { logIn, signUp } from "./actions";

type LoginProps = PageProps<"/login">;

async function LoginError({searchParams}: Pick<LoginProps, "searchParams">) {
    const { error } = await searchParams;
    if (!error) return null;
    return (
        <p role="alert">
            {error === "signup" ? "Could not create the account." : "Wrong email or password."}
        </p>
    );
}

export default async function Login({searchParams}: PageProps<"/login">) {
    return (
        <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
            <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">
                <form className="flex w-full flex-col gap-6">
                    <Suspense fallback={null}>
                        <LoginError searchParams={searchParams} />
                    </Suspense>
                    <Field>
                        <FieldLabel htmlFor="email">Email</FieldLabel>
                        <Input id="email" type="email" name="email" placeholder="Enter email" required />

                        <FieldLabel htmlFor="password">Password</FieldLabel>
                        <Input id="password" type="password" name="password" placeholder="Enter password" minLength={6} required/>

                        <Button type="submit" formAction={logIn}>Login</Button>
                        <Button type="submit" formAction={signUp}>SignUp</Button>
                    </Field>
                </form>
            </main>
        </div>
    );
}
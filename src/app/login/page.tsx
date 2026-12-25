import { Input } from "@/components/ui/input";
import {
  Field,
  FieldLabel,
} from "@/components/ui/field"
import { Button } from "@/components/ui/button";

export default function Login() {
    return (
        <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
            <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">
                <Field>
                    <FieldLabel>Email</FieldLabel>
                    <Input type="email" placeholder="Enter email" />

                    <FieldLabel>Password</FieldLabel>
                    <Input type="password" placeholder="Enter password" />

                    <Button>Login</Button>
                </Field>
            </main>
        </div>
    );
}
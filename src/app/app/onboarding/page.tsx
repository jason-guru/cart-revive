'use client'
import { createWorkspaceAndStore } from "./action";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useActionState } from "react";

function SecretBox({ secret }: { secret: string }) {
    return (
        <div className="flex w-full flex-col gap-4">
            <p>Save this key now; you’ll paste it into the WordPress plugin. It won’t be shown again.</p>
            <Input aria-label="Plugin key" value={secret} readOnly />
            <Button type="button" onClick={() => navigator.clipboard.writeText(secret)}>Copy key</Button>
        </div>
    );
}

export default function Onboarding() {
    const [state, formAction, isPending] = useActionState(createWorkspaceAndStore, {});
    return (
        <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
            <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">
                {state.secret ? (
                    <SecretBox secret={state.secret}/>
                ) : (
                    <form action={formAction} className="flex w-full flex-col gap-6">
                        {state.error && <p role="alert">{state.error}</p>}
                        <Field>
                            <FieldLabel htmlFor="workspace">
                                Workspace
                                <Input id="workspace" name="workspace" type="text" maxLength={100} required/>
                            </FieldLabel>
                            <FieldLabel htmlFor="store">
                                Store
                                <Input id="store" name="store" type="text" maxLength={100} required/>
                            </FieldLabel>
                            <FieldLabel htmlFor="url">
                                Store Url
                                <Input id="url" name="url" type="text" required/>
                            </FieldLabel>
                            <Button type="submit" disabled={isPending}>         {isPending ? "Creating..." : "Create store"}
                            </Button>
                        </Field>
                    </form>
                )}
            </main>
        </div>
    )
}
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { Database } from "@/lib/database.types";
import { io } from "next/cache";

export async function createClient() {
    await io();
    const cookieStore = await cookies();
    return createServerClient<Database>(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
        {
            cookies: {
                getAll: () => cookieStore.getAll(),
                setAll: (list) => {
                    try {
                        list.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
                    } catch {}
                },
            }
        }
    );
}
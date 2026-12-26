'use server';
import { createClient } from "@/lib/supabase/server";

export type OnboardingState = { secret?: string, error?: string};

const isHttpUrl = (url: string) => /^https?:\/\/[^\s]+$/.test(url);

export async function createWorkspaceAndStore(_prev: OnboardingState, formData: FormData): Promise<OnboardingState> {
    const workspaceName = String(formData.get('workspace') ?? '').trim();
    const storeName = String(formData.get('store') ?? '').trim();
    const siteUrl = String(formData.get('url') ?? '').trim();

    if(!workspaceName || !storeName || !isHttpUrl(siteUrl)) {
        return { error: 'Fill in every field, with a URL starting with https://' };
    }

    const supabase = await createClient();
    const {data: workspaceId, error: wsError} = await supabase.rpc('create_workspace', {ws_name: workspaceName});

    if (wsError || !workspaceId) return { error: 'Could not create the workspace.' };

    const {data: secret, error: storeError } = await supabase.rpc('create_store', {ws: workspaceId, store_name: storeName, url: siteUrl});

    if (storeError || !secret) return { error: 'Could not add the store.' };
    return { secret };
}
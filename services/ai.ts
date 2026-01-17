
import { supabase } from './supabase';

export const aiService = {
    /**
     * Saves a message to the 'historial' table.
     * @param message The text content of the message
     * @param role Who sent the message ('user' or 'model')
     */
    async logMessage(message: string, role: 'user' | 'model') {
        const { data: { user } } = await supabase.auth.getUser();

        // We allow logging even if user is null? Or enforce user?
        // Based on schema, user_id is nullable (unless I enforced it).
        // Let's try to get user id if available.

        const { error } = await supabase
            .from('historial')
            .insert([
                {
                    message,
                    role,
                    user_id: user?.id || null
                }
            ]);

        if (error) {
            console.error('Error logging AI message:', error);
        }
    },

    /**
     * Example function to be called when Gemini responds.
     * You should call this anywhere in your app where you handle the Gemini response.
     */
    async onGeminiResponse(userPrompt: string, modelResponse: string) {
        // Log user message
        await this.logMessage(userPrompt, 'user');
        // Log model response
        await this.logMessage(modelResponse, 'model');
    }
};

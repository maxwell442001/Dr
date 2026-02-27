/**
 * AI Client — OpenRouter API Integration
 * Connects AI to the clinic's Supabase data for intelligent Q&A
 */

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

export interface AIMessage {
    role: 'system' | 'user' | 'assistant';
    content: string;
}

export interface AIResponse {
    content: string;
    error?: string;
}

/**
 * Send a message to OpenRouter and get a response
 */
export async function sendAIMessage(
    messages: AIMessage[],
    systemContext: string
): Promise<AIResponse> {
    const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY;
    const model = import.meta.env.VITE_OPENROUTER_MODEL || 'arcee-ai/trinity-large-preview:free';

    if (!apiKey) {
        return { content: '', error: 'OpenRouter API key not configured. Add VITE_OPENROUTER_API_KEY to .env' };
    }

    const systemMessage: AIMessage = {
        role: 'system',
        content: `أنت مساعد ذكي متخصص في إدارة مراكز التأهيل الرياضي والاستشفاء. اسمك "مساعد تأهيل".
تعمل داخل نظام RehabPro لإدارة المصابين والجلسات والمالية.
أجب دائماً باللغة العربية. كن دقيقاً ومختصراً.
إذا سُئلت عن بيانات محددة، استخدم المعلومات المتاحة لك فقط.
لا تختلق بيانات غير موجودة.

=== بيانات النظام الحالية ===
${systemContext}
=== نهاية البيانات ===

قواعد مهمة:
1. أجب بالعربية دائماً
2. استخدم الأرقام العربية عند ذكر الإحصائيات
3. كن مختصراً ومفيداً
4. إذا لم تجد معلومة، قل "لا تتوفر لدي هذه المعلومة حالياً"
5. يمكنك تقديم نصائح طبية عامة لكن وضّح أنها ليست بديلاً عن رأي الطبيب`
    };

    try {
        const response = await fetch(OPENROUTER_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`,
                'HTTP-Referer': window.location.origin,
                'X-Title': 'RehabPro AI Assistant',
            },
            body: JSON.stringify({
                model,
                messages: [systemMessage, ...messages],
                max_tokens: 1024,
                temperature: 0.7,
                top_p: 0.9,
            }),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            console.error('OpenRouter API error:', response.status, errorData);
            return {
                content: '',
                error: `خطأ في الاتصال بالذكاء الاصطناعي (${response.status}). حاول مرة أخرى.`
            };
        }

        const data = await response.json();
        const content = data.choices?.[0]?.message?.content || '';

        if (!content) {
            return { content: '', error: 'لم يتم الحصول على رد من الذكاء الاصطناعي.' };
        }

        return { content };
    } catch (error) {
        console.error('AI request failed:', error);
        return {
            content: '',
            error: 'فشل الاتصال بالذكاء الاصطناعي. تحقق من اتصال الإنترنت.'
        };
    }
}

export const useAjax = () => {
    const root = import.meta.env.VITE_BACKEND_URL || '';

    const get = async (uri: string, data: Record<string, any> = {}) => {
        const params = new URLSearchParams(data).toString();

        const response = await fetch(
            `${root}/${uri}${!!params ? `?${params}` : ''}`,
            {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${sessionStorage.getItem("auth_token") || ""}`
                }
            }
        );

        return response.json();
    }

    const post = async (uri : string, data : {} = {}, auth = true) => {
        const response = await fetch(`${root}/${uri}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...(auth ? { 'Authorization': `Bearer ${sessionStorage.getItem("auth_token") || ""}` } : {})
            },
            body: JSON.stringify(data),
        });
        return response.json();
    }

    return { get, post };
}

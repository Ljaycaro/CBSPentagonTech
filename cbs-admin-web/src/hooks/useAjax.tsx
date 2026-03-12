export const useAjax = () => {
    const get = async (uri: string, data: Record<string, any> = {}) => {
        const params = new URLSearchParams(data).toString();

        const response = await fetch(
            `${import.meta.env.VITE_BACKEND_URL}/${uri}${!!params ? `?${params}` : ''}`,
            {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${sessionStorage.getItem("auth_token") || ""}`
                }
            }
        );

        return response.json();
    }

    const post = async (uri : string, data : {} = {}) => {
        const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/${uri}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${sessionStorage.getItem("auth_token") || ""}`
            },
            body: JSON.stringify(data),
        });
        return response.json();
    }

    return { get, post };
}

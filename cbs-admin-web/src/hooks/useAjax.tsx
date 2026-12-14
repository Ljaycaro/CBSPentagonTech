export const useAjax = (method : string, action : string) => {
    const sendRequest = async (data : object) => {
        const response = await fetch(action, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${sessionStorage.getItem("auth_token") || ""}`
            },
            body: JSON.stringify(data),
        });
        return response.json();
    }

    return { sendRequest };
}
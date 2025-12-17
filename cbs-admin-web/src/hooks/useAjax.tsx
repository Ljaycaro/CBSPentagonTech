export const useAjax = (method : string, action : string) => {
    const sendRequest = async (data : object) => {
        const response = await fetch(action, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
        });
        return response.json();
    }

    return { sendRequest };
}
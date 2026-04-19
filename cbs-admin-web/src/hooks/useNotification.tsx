import { useState, useEffect } from 'react';
import type { NotificationItem } from '../components/Notification';
import { useAjax } from './useAjax';

export type NotificationStatus = "unread" | "read";
export type NotificationType = "booking" | "feedback" | "system";

export interface Notification {
    notification_id: string;
    affected_user: string;
    actor_id: string;
    status: NotificationStatus;
    message: string;
    notification_type: NotificationType;
    created_at: string | Date;
}

export const useNotifications = () => {
    // FIX: Match the state type to the mapped UI type
    const [notifications, setNotifications] = useState<NotificationItem[]>([]);
    const ajax = useAjax();

    const fetchNotifications = async () => {
        try {
            const response = await ajax.get('api/notifications') as Notification[];
            
            const mapped: NotificationItem[] = response.map(n => ({
                // We use 'as any' or convert to number if NotificationItem.id is strictly a number
                id: n.notification_id as any, 
                title: n.notification_type.replace('_', ' ').toUpperCase(),
                description: n.message,
                icon: 'gear', 
                timestamp: new Date(n.created_at).toLocaleTimeString([], { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                })
            }));

            // This now works because types match
            setNotifications(mapped);
        } catch (err) {
            console.error("Polling error:", err);
        }
    };

    useEffect(() => {
        fetchNotifications(); 
        const intervalId = setInterval(fetchNotifications, 5000); 
        
        return () => clearInterval(intervalId); 
    }, [ajax]); 

    return { notifications };
};
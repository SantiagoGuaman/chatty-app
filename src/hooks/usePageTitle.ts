import { useState } from "react";

export function usePageTitle() {
    const [title, setTitle] = useState<string>("Chatty");
    const [subtitle, setSubtitle] = useState<string>("Conversaciones");

    return { title, subtitle, setTitle, setSubtitle };
}
import { Outlet } from "react-router-dom";
import Header from "@components/layout/Header";
import PageWrapper from "@components/layout/PageWrapper";
import { usePageTitle } from "@/hooks/usePageTitle";

export default function AppLayout() {
    const { title, subtitle } = usePageTitle();

    return (
        <div className="flex h-screen overflow-hidden">

            <div className="flex flex-col flex-1 overflow-hidden">
                <Header title={title} subtitle={subtitle} />
                <PageWrapper>
                    <Outlet />
                </PageWrapper>
            </div>
        </div>
    );
}
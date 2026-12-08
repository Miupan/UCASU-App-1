import AnnouncementListScreen from "@/app/(tabs)/clubs/announcements/[societyId]";

// Same list students see, kept in the dashboard stack so Back returns to the dashboard instead of the society page. The society is determined by the signed-in user's societyId.
export default function DashboardAnnouncements() {
    return <AnnouncementListScreen />;
}
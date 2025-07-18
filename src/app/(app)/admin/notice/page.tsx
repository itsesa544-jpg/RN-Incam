import { NoticeGenerator } from "./components/notice-generator";

export default function AdminNoticePage() {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Admin Notice Generator</h1>
        <p className="text-muted-foreground">
          Use generative AI to craft compelling admin notices for the homepage.
        </p>
      </div>
      <NoticeGenerator />
    </div>
  );
}

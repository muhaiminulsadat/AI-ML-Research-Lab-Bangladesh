import RecruitmentHero from "./_components/RecruitmentHero";
import JoinFormContainer from "./_components/JoinFormContainer";

export const metadata = {
  title: "Join Us | AI & ML Research Lab",
  description:
    "Apply to become a researcher, engineer, or team member at the AI & ML Research Lab Bangladesh.",
};

export default function JoinPage() {
  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 space-y-8 max-w-4xl mx-auto">
      <RecruitmentHero />
      <JoinFormContainer />
    </div>
  );
}

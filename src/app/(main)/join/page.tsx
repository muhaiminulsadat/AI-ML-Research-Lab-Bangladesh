import RecruitmentHero from "./_components/RecruitmentHero";
import JoinFormContainer from "./_components/JoinFormContainer";

export const metadata = {
  title: "Join Us | AI & ML Research Lab",
  description:
    "Apply to become a researcher, engineer, or team member at the AI & ML Research Lab Bangladesh.",
};

export default function JoinPage() {
  return (
    <div className="mx-auto min-h-screen w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <JoinFormContainer>
        <RecruitmentHero />
      </JoinFormContainer>
    </div>
  );
}

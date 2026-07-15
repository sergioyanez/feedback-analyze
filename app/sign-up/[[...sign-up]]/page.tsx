import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_30%_20%,#0f1f3d_0%,#050914_60%)] px-4 py-12">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-blue-500 opacity-20 blur-3xl"
      />
      <div className="relative z-10">
        <SignUp />
      </div>
    </div>
  );
}

// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ProfileCoursework from "./ProfileCoursework";

vi.mock("next/image", () => ({
  default: ({ src, alt }: { src: string; alt: string }) => <span data-testid="thumb" data-src={src} aria-label={alt} />,
}));

describe("ProfileCoursework", () => {
  it("shows an empty state with a browse link", () => {
    render(<ProfileCoursework enrollments={[]} />);
    expect(screen.getByText("No courses yet")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /browse/i })).toHaveAttribute("href", "/courses");
  });

  it("lists enrollments with progress and links", () => {
    render(
      <ProfileCoursework
        enrollments={[
          { _id: "e1", progress: 40, course: { _id: "c1", title: "Deep Learning", difficulty: "advanced", thumbnail: "https://x.dev/a.png" } },
          { _id: "e2", progress: 100, isCompleted: true, course: { _id: "c2", title: "Linear Algebra" } },
        ]}
      />,
    );
    expect(screen.getByRole("link", { name: /deep learning/i })).toHaveAttribute("href", "/courses/c1");
    expect(screen.getByText("40%")).toBeInTheDocument();
    expect(screen.getByText("advanced")).toBeInTheDocument();
    expect(screen.getByTestId("thumb")).toHaveAttribute("data-src", "https://x.dev/a.png");
    expect(screen.getByText("LA")).toBeInTheDocument();
    expect(screen.queryByText("100%")).not.toBeInTheDocument();
    expect(screen.getAllByRole("progressbar")).toHaveLength(2);
  });
});

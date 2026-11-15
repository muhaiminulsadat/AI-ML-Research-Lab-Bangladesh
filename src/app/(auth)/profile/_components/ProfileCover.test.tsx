// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { CoverPhoto } from "@/lib/unsplash";
import ProfileCover from "./ProfileCover";

vi.mock("next/image", () => ({
  default: ({ src, alt }: { src: string; alt: string }) => <span role="img" aria-label={alt} data-src={src} />,
}));
vi.mock("react-hot-toast", () => ({ default: { success: vi.fn(), error: vi.fn() } }));

const photo: CoverPhoto = {
  id: "p1",
  url: "https://images.unsplash.com/photo-p1",
  color: "#223344",
  alt: "misty hills",
  author: "Jane Doe",
  authorUrl: "https://unsplash.com/@jane?utm_source=ai_ml_lab",
  photoUrl: "https://unsplash.com/photos/p1?utm_source=ai_ml_lab",
};

describe("ProfileCover", () => {
  it("renders the photo and member id without a credit badge", () => {
    render(<ProfileCover photo={photo} memberId="ML-0007" />);
    expect(screen.getByRole("img", { name: "misty hills" })).toHaveAttribute("data-src", photo.url);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Copy member ID ML-0007" })).toBeInTheDocument();
  });

  it("renders a plain surface without image, credit or member id when no photo", () => {
    const { container } = render(<ProfileCover photo={null} memberId={null} />);
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(container.querySelector("svg")).not.toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

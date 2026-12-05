import { describe, expect, it, vi } from "vitest";
import { validateRental, rentalDuration } from "@/lib/request-rules";
import { baseSchema, uploadRequestPhotos } from "@/lib/requests";

const { upload } = vi.hoisted(() => ({ upload: vi.fn() }));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { storage: { from: () => ({ upload }) } },
}));

describe("Request validation", () => {
  it("rejects a rental ending before its start", () => {
    expect(validateRental({ start: "2026-12-10", end: "2026-12-09" })).not.toBeNull();
    expect(validateRental({ start: "2026-12-10", end: "2026-12-12" })).toBeNull();
  });
  it("records an inclusive rental duration", () => {
    expect(rentalDuration("2026-12-10", "2026-12-12")).toBe("3 jour(s)");
    expect(rentalDuration("2028-02-29", "2028-02-29")).toBe("1 jour(s)");
  });
  it("rejects calendar dates that JavaScript would otherwise roll forward", () => {
    expect(validateRental({ start: "2026-02-30", end: "2026-03-01" })).not.toBeNull();
    expect(rentalDuration("2026-02-30", "2026-03-05")).toBe("");
  });
  it("requires the client name and phone", () => {
    expect(
      baseSchema.safeParse({ full_name: "", phone: "", email: "", company: "", message: "" })
        .success,
    ).toBe(false);
    expect(
      baseSchema.safeParse({
        full_name: "Client Test",
        phone: "+212600000000",
        email: "",
        company: "",
        message: "",
      }).success,
    ).toBe(true);
  });
  it("requires digits in a phone number", () => {
    const request = {
      full_name: "Client Test",
      phone: "+- (...) ",
      email: "",
      company: "",
      message: "",
    };
    expect(baseSchema.safeParse(request).success).toBe(false);
  });
  it("validates the entire set of attachments before starting an upload", async () => {
    const photo = new File(["test"], "test.png", { type: "image/png" });
    const invalidFile = new File(["test"], "test.txt", { type: "text/plain" });

    await expect(uploadRequestPhotos([photo, invalidFile])).rejects.toThrow("Seules les images");
    await expect(uploadRequestPhotos(Array.from({ length: 6 }, () => photo))).rejects.toThrow(
      "5 photos",
    );
    expect(upload).not.toHaveBeenCalled();
  });
});

import { ImageResponse } from "next/og";
import { blossomDataUri } from "@/lib/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

/** Favicon: a cherry blossom on a round night badge (src/app/favicon.ico is the same design). */
export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: "50%",
          border: "2px solid #C9A46A",
          background: "radial-gradient(circle at 50% 50%, #3A0D1D 0%, #16070C 70%, #090708 100%)",
        }}
      >
        <img src={blossomDataUri()} width={54} height={54} alt="" />
      </div>
    ),
    size,
  );
}

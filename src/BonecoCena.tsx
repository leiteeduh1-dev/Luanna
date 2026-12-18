import { AbsoluteFill } from "remotion";
import { Boneco } from "./Boneco";

export const BonecoCena: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#3a3f4b",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Boneco height={900} />
    </AbsoluteFill>
  );
};

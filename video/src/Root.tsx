import { Composition } from "remotion";
import { Film, FILM_FRAMES } from "./Film";

export const Root = () => (
  <>
    <Composition id="MunshiFilm" component={Film} durationInFrames={FILM_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="MunshiVertical" component={Film} durationInFrames={FILM_FRAMES} fps={30} width={1080} height={1350} />
  </>
);

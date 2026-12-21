export type DioramaFigure = {
  name: string;
  title?: string;
  means?: string;
  hint?: string;
};

export type DioramaContext = {
  read: string;
  destroy: () => void;
};

declare const Diorama: {
  figures: DioramaFigure[];
  figure: (spec: Record<string, unknown>) => DioramaFigure;
  mount: (
    fig: DioramaFigure,
    opts: { el: HTMLElement; theme?: unknown; reduced?: boolean },
  ) => DioramaContext;
};

export default Diorama;

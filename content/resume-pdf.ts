// Written by `npm run resume` from the PDF in public/. Don't edit by hand: replace the PDF and run it again.
export type ResumePdf = {
  /** Where the PDF is served. */
  file: string;
  /** The file name shown above the preview. */
  name: string;
  pages: readonly { src: string; width: number; height: number }[];
};

export const resumePdf: ResumePdf | null = {
  "file": "/Aditya-Banerjee-Resume.pdf",
  "name": "Aditya-Banerjee-Resume.pdf",
  "pages": [
    {
      "src": "/media/resume/page-c4b1c129-1.png",
      "width": 1880,
      "height": 2433
    }
  ]
};

import { movieSort } from "../ts/functions";

import { IMovie } from "../ts/models/Movie";

const sample: IMovie[] = [
  { Title: "B", imdbID: "2", Type: "movie", Poster: "p", Year: "2000" },
  { Title: "A", imdbID: "1", Type: "movie", Poster: "p", Year: "1999" },
  { Title: "C", imdbID: "3", Type: "movie", Poster: "p", Year: "2001" },
];

describe("movieSort", () => {
  test("sorterar alfabetiskt (desc default = A→Ö)", () => {
    const input = [...sample];
    const res = movieSort(input);
    expect(res.map((m) => m.Title)).toEqual(["A", "B", "C"]);
  });

  test("sorterar omvänt när desc=false (Ö→A)", () => {
    const input = [...sample];
    const res = movieSort(input, false);
    expect(res.map((m) => m.Title)).toEqual(["C", "B", "A"]);
  });
});

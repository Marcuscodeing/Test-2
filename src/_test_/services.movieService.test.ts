import axios from "axios";
import { getData } from "../ts/services/movieService";

jest.mock("axios"); // plockar __mocks__/axios.ts

describe("movieService.getData", () => {
  test("returnerar Search-listan vid lyckat svar", async () => {
    (axios.get as jest.Mock).mockResolvedValueOnce({
      data: {
        Search: [
          {
            Title: "Alien",
            imdbID: "tt0078748",
            Type: "movie",
            Poster: "p1",
            Year: "1979",
          },
          {
            Title: "Aliens",
            imdbID: "tt0090605",
            Type: "movie",
            Poster: "p2",
            Year: "1986",
          },
        ],
      },
    });

    const res = await getData("alien");
    expect(axios.get).toHaveBeenCalledWith(
      "http://omdbapi.com/?apikey=416ed51a&s=alien"
    );
    expect(res).toHaveLength(2);
    expect(res[0].Title).toBe("Alien");
  });

  test("returnerar tom array vid fel", async () => {
    (axios.get as jest.Mock).mockRejectedValueOnce(new Error("Network down"));
    const res = await getData("whatever");
    expect(res).toEqual([]);
  });
});

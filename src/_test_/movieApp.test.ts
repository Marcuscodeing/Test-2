/** @jest-environment jsdom */

jest.mock("../ts/services/movieService", () => ({
  getData: jest.fn(),
}));

import { getData } from "../ts/services/movieService";
import {
  init,
  handleSubmit,
  createHtml,
  displayNoResult,
} from "../ts/movieApp";
import type { IMovie } from "../ts/models/Movie";

const mockedGetData = getData as jest.MockedFunction<typeof getData>;

const html = `
  <div id="app">
    <form id="searchForm">
      <input type="text" id="searchText" />
      <button type="submit" id="search">Sök</button>
    </form>
    <div id="movie-container"></div>
  </div>
`;

beforeEach(() => {
  document.body.innerHTML = html;
  jest.clearAllMocks();
});

describe("init", () => {
  test("registrerar submit-lyssnare på formuläret", () => {
    const form = document.getElementById("searchForm") as HTMLFormElement;
    const spy = jest.spyOn(form, "addEventListener");
    init();
    expect(spy).toHaveBeenCalledWith("submit", expect.any(Function));
  });

  test("submit-lyssnaren förhindrar submit och triggar handleSubmit", () => {
    // Verifierar att init kopplar upp lyssnaren och att handleSubmit går igång
    const form = document.getElementById("searchForm") as HTMLFormElement;
    mockedGetData.mockResolvedValueOnce([]); // för att undvika nätverk
    init();

    const preventSpy = jest.fn();
    const event = new Event("submit", {
      bubbles: true,
      cancelable: true,
    }) as unknown as SubmitEvent;
    Object.defineProperty(event, "preventDefault", { value: preventSpy });

    form.dispatchEvent(event);

    expect(preventSpy).toHaveBeenCalled();
    expect(mockedGetData).toHaveBeenCalled(); // innebär att handleSubmit körts
  });
});

describe("handleSubmit", () => {
  test("anropar getData med inputvärde och renderar filmer samt rensar container först", async () => {
    const input = document.getElementById("searchText") as HTMLInputElement;
    const container = document.getElementById(
      "movie-container"
    ) as HTMLDivElement;

    // Lägg in skräp som ska rensas bort
    container.innerHTML = "<span>old</span>";

    input.value = "alien";
    const movies: IMovie[] = [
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
    ];
    mockedGetData.mockResolvedValueOnce(movies);

    await handleSubmit();

    expect(mockedGetData).toHaveBeenCalledWith("alien");
    // old innehåll ska vara borta
    expect(container.querySelector("span")).toBeNull();
    // två kort
    const cards = container.querySelectorAll(".movie");
    expect(cards.length).toBe(2);
    // kontrollera titel + bild/alt på första
    const first = cards[0];
    expect(first.querySelector("h3")?.textContent).toBe("Alien");
    const img = first.querySelector("img") as HTMLImageElement;
    expect(img.src).toContain("p1");
    expect(img.alt).toBe("Alien");
  });

  test("visar 'Inga sökresultat att visa' vid tom array", async () => {
    const input = document.getElementById("searchText") as HTMLInputElement;
    const container = document.getElementById(
      "movie-container"
    ) as HTMLDivElement;

    input.value = "nope";
    mockedGetData.mockResolvedValueOnce([]);

    await handleSubmit();

    expect(container.textContent).toContain("Inga sökresultat att visa");
  });

  test("visar 'Inga sökresultat att visa' vid fel från service", async () => {
    const input = document.getElementById("searchText") as HTMLInputElement;
    const container = document.getElementById(
      "movie-container"
    ) as HTMLDivElement;

    input.value = "boom";
    mockedGetData.mockRejectedValueOnce(new Error("Network down"));

    await handleSubmit();

    expect(container.textContent).toContain("Inga sökresultat att visa");
  });
});

describe("createHtml", () => {
  test("skapar .movie-kort med h3 och img (src + alt)", () => {
    const container = document.getElementById(
      "movie-container"
    ) as HTMLDivElement;
    const movies: IMovie[] = [
      { Title: "A", imdbID: "1", Type: "movie", Poster: "pa", Year: "1999" },
      { Title: "B", imdbID: "2", Type: "movie", Poster: "pb", Year: "2000" },
    ];

    createHtml(movies, container);

    const cards = container.querySelectorAll(".movie");
    expect(cards.length).toBe(2);

    const t0 = cards[0].querySelector("h3")?.textContent;
    const i0 = cards[0].querySelector("img") as HTMLImageElement;

    expect(t0).toBe("A");
    expect(i0.src).toContain("pa");
    expect(i0.alt).toBe("A");
  });
});

describe("displayNoResult", () => {
  test("lägger till ett <p> med korrekt text", () => {
    const container = document.getElementById(
      "movie-container"
    ) as HTMLDivElement;
    displayNoResult(container);

    const p = container.querySelector("p");
    expect(p).not.toBeNull();
    expect(p?.textContent).toBe("Inga sökresultat att visa");
  });
});

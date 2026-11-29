import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { App } from "../../src/App";

/** Render the whole app as a user would land on `url`. The only fake is the network (MSW). */
export function renderApp(url = "/") {
  const user = userEvent.setup();
  const utils = render(
    <MemoryRouter initialEntries={[url]}>
      <App />
    </MemoryRouter>,
  );
  return { user, ...utils };
}

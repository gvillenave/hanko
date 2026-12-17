import { ContextType, render } from "preact";
import { act } from "preact/test-utils";
import { useState } from "preact/hooks";
import { TranslateContext } from "@denysvuika/preact-translate";
import { State } from "@teamhanko/hanko-frontend-sdk";
import { AppContext } from "../src/contexts/AppProvider";
import LoginInitPage from "../src/pages/LoginInitPage";

jest.mock("../src/contexts/AppProvider", () => ({
  AppContext: jest.requireActual("preact").createContext(null),
}));

describe("login identifier initialization", () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
  });

  afterEach(() => {
    act(() => render(null, container));
    container.remove();
  });

  it.each([
    ["email", "nobody@example.com"],
    ["username", "nobody"],
    ["identifier", "nobody@example.com"],
  ])("waits for the %s state before accepting input", async (type, value) => {
    const run = jest.fn().mockResolvedValue(undefined);
    const state = {
      actions: {
        continue_with_login_identifier: {
          enabled: true,
          inputs: { [type]: { required: true } },
          run,
        },
        webauthn_generate_request_options: { enabled: false },
        thirdparty_oauth: { enabled: false },
        remember_me: { enabled: false },
      },
    } as unknown as State<"login_init">;

    function Page() {
      const [uiState, setUIState] = useState({ isDisabled: false });
      const context = {
        uiState,
        setUIState,
        initialComponentName: "login",
        isOwnFlow: () => true,
        hanko: {
          onBeforeStateChange: () => () => undefined,
          onAfterStateChange: () => () => undefined,
        },
      } as unknown as ContextType<typeof AppContext>;

      return (
        <TranslateContext.Provider
          value={
            { t: (key: string) => key } as ContextType<typeof TranslateContext>
          }
        >
          <AppContext.Provider value={context}>
            <LoginInitPage state={state} />
          </AppContext.Provider>
        </TranslateContext.Provider>
      );
    }

    await act(() => {
      render(<Page />, container);
      expect(container.querySelector("input")?.disabled).toBe(true);
      expect(container.querySelector("button")?.disabled).toBe(true);
    });

    const input = container.querySelector("input")!;
    const button = container.querySelector("button")!;
    expect(input.disabled).toBe(false);
    expect(button.disabled).toBe(false);
    expect(run).not.toHaveBeenCalled();

    await act(() => {
      input.value = value;
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await act(() => {
      container
        .querySelector("form")!
        .dispatchEvent(
          new Event("submit", { bubbles: true, cancelable: true }),
        );
    });
    expect(run).toHaveBeenCalledTimes(1);
    expect(run).toHaveBeenCalledWith({ [type]: value });
  });
});

---
title: "Mobile Development with Blood | iOS, Android and Expo"
heading: "Mobile apps in Blood"
description: "Build a tap counter with Blood Native and Expo, change how each tap updates the screen and test the result before opening a simulator."
resources: ["Blood Native","Blood for VS Code","Testing guide"]
---

## How Blood Native works

[Blood Native](https://github.com/erkamyaman/blood-native) lets you describe a screen in Blood. In the Expo starter, React Native’s Fabric renderer displays native views. Your Blood code decides what a tap does and what the next screen looks like.

| Decision | Blood Native with Expo | React Native with Expo |
| --- | --- | --- |
| Describe the screen | Call view methods in `draw` | Write [React components](https://reactnative.dev/docs/intro-react-native-components) |
| Handle a tap | Send a message to `on` | Supply an event handler |
| Store the count | A field in `State` | Component state, for example `useState` |

Both paths use Expo here. For a first experiment, keep the generated app small enough that you can follow one tap from the button to the text on screen.

## Create the app

This walkthrough uses [Blood Native 0.2.2](https://github.com/erkamyaman/blood-native/tree/v0.2.2/packages/blood-native). Its starter targets Blood 0.0.23. Use Node.js 22.13 or newer, [install Blood](../written-in-blood/official-resources/) and make sure Clang can build WebAssembly and `wasm-ld` is available.

```sh
npx blood-native@0.2.2 doctor
npx blood-native@0.2.2 new tapcounter
cd tapcounter
npm test
```

The starter has tests for taps and dark mode. Run them before editing so you can distinguish setup failures from a change in behavior.

## Make one tap count twice

Open `src/main.blood`. In the `.Tap` branch of `on`, change `s.taps += 1` to `s.taps += 2`. In `draw`, change the text in the button call.

```blood
v.button("tap", "Add two", .Tap, BUTTON)
```

Keep the identifier `"tap"`. The test locates the button by its path, so changing the visible text does not break the selector.

Run `npm test`. The test taps twice and still expects 2. In `src/main_tests.blood` change the assertion after the second tap to the following.

```blood
assert t.text("page/line/count") == "4"
```

Run the tests again. Both should pass. The dark mode test checks that the background still changes independently of the count.

## Open on iOS or Android

Run `npx expo start`. Scan the QR code with a compatible Expo Go installation, or press **i** for an iOS simulator on a Mac with Xcode and **a** for a configured Android emulator. From a fresh start, two taps should show 4.

For local native builds, the corresponding commands are `npx expo run:ios` and `npx expo run:android`. These require the platform build tools. See the [Expo development guide](https://docs.expo.dev/get-started/start-developing/) for device setup.

## Common questions

### Why did the count survive an edit?

The starter can keep state during hot reload. Restart the app before checking a result that assumes a zero count.

### What if the compiler versions differ?

Check the version chosen by Blood Native and run `npx blood-native doctor` in the project. A newer repository checkout can target a different toolchain than the published starter. For a missing linker, check the [WebAssembly build steps](../webassembly/#build-the-module).

### Where are the larger examples?

Explore the [Tour app](https://github.com/erkamyaman/blood-native/tree/main/examples/tour) for lists, sheets and motion. For desktop windows or graphics, see the [UI libraries](../written-in-blood/libraries/#ui-and-graphics).

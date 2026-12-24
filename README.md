# Interactive Svg Path Data Builder

This application lets users interactively build and inspect SVG path strings visually.

## Features

- Interactive point and handle dragging
- Add move line cubic and close commands
- Real time SVG path code generation
- Quick copy button for generated path data

## How it works

The application maintains an internal list of drawing commands and translates them into an SVG path string. Users can click the canvas to append new nodes or drag existing handles to update coordinates dynamically.

## Run

Open `index.html` in a browser. No install or build step.

## Files

- `index.html`: Main HTML document layout
- `style.css`: CSS styles matching variables
- `script.js`: Path builder logic and interaction

<p align="center"><img src="src/renderer/assets/logo.svg" width="96" alt=""></p>
<h1 align="center">Adablok</h1>
<p align="center"><b>Circuit, code, simulation and upload in one app.</b><br>For everyone who starts with Arduino.</p>
<p align="center"><a href="https://hsyn-snmz.github.io/adablok/?lang=en"><b>Try it on the website</b></a></p>
<p align="center"><b>English</b> · <a href="README.tr.md">Türkçe</a></p>

## All in one app

No drawing in one program, coding in the next and testing in a third. All four happen in the same window, with the same project:

| 1. Draw the circuit here | 2. Write the code here |
| --- | --- |
| ![Circuit of a parking sensor](pictures/steps/en/circuit.webp) | ![Blocks and the C++ code of the same project](pictures/steps/en/code.webp) |
| Plug in the parts and pull the wires. The app warns about mistakes. | Snap the blocks together. They know the parts of your circuit, and the C++ stands beside them. |
| **3. Simulate it here** | **4. Upload it from here** |
| ![The same project in the simulation](pictures/steps/en/simulation.webp) | ![The same project on its way to the board](pictures/steps/en/upload.webp) |
| The circuit you drew runs the code you wrote. Move the sensor and follow the glowing block. | Plug in the USB cable and press one button. The same program runs on the real Arduino. |

![A running light in the simulation: the block that runs is framed](pictures/running-light.gif)

## Boards

![Arduino Nano, Uno and Mega 2560 in the same scale](pictures/boards.webp)

You choose the board for your project and can change it later. The blocks are the same on all three.

| | Nano | Uno | Mega 2560 |
| --- | --- | --- | --- |
| Good for | small circuits, plugs into the breadboard | the first steps | projects with many parts |
| Digital pins | 14 | 14 | 54 |
| Analog pins | 8 | 6 | 16 |
| Pins for brightness and speed (PWM) | 6 | 6 | 15 |
| Room for the program | 30 KB | 31.5 KB | 248 KB |

## Download

Get **Adablok-Setup** from the [releases page](https://github.com/hsyn-snmz/adablok/releases/latest). It needs 64-bit Windows and about 700 MB of space, no internet. An administrator is only asked for the driver of clone boards (CH340), which you can leave out.

The installer is not signed yet, so Windows may say "Windows protected your PC". Choose **More info**, then **Run anyway**. Projects are kept in `Documents\Adablok` and stay when you remove the app.

## Languages

The whole app, with its blocks, tasks and library, speaks six languages. You choose one in the settings.

| Language | |
| --- | --- |
| 🇹🇷 Turkish | Türkçe |
| 🇬🇧 English | English |
| 🇪🇸 Spanish | Español |
| 🇧🇷 Portuguese (Brazil) | Português (Brasil) |
| 🇩🇪 German | Deutsch |
| 🇫🇷 French | Français |

Turkish is the original. No native speaker has read the other five yet, so corrections are very welcome.

![The same program in six languages](pictures/languages.webp)

Found a mistake, or want to add your language? All texts are in [`src/locales`](src/locales), one file for each language.

## What it can do

- **Circuit:** put parts on a breadboard and pull the wires. The app warns about mistakes such as a short circuit or an LED without a resistor.
- **Code:** blocks that match C++ one to one. The C++ code stands beside them and can be exported as an Arduino sketch.
- **Simulation:** the compiled program runs on a simulated chip, in 2D and 3D. Pause it, go block by block, read the serial monitor, measure with a voltmeter.
- **Upload:** send the same program to a real board over USB.
- **Learn:** 11 guided tasks, 89 example projects and an illustrated library with 68 pages.
- **Offline:** the compiler and all libraries come with the app. No account, no internet, nothing is sent anywhere.

| | |
| --- | --- |
| ![Home page](pictures/home.webp) | ![A pedestrian crossing in 3D](pictures/three.webp) |

## Parts and blocks

<!-- lists -->
### Input parts (6)

They tell the board what your hands are doing.

| Part | What it does | Blocks |
| --- | --- | --- |
| **Button** | Pressing it connects the left and right legs; letting go separates them. | Is the button pressed? |
| **Slide switch** | Joins its middle leg with one of the outer legs. It stays where you leave it. | Is the switch on? |
| **Potentiometer** | Turning the knob changes the voltage at its middle leg. The board reads it as a number from 0 to 1023. | Potentiometer value |
| **Joystick** | Gives its movement in two directions as two numbers. Pressing the stick works like a button. | Joystick value, Is the joystick pressed? |
| **Keypad** | Keys with numbers and letters. Use it to type a code or a number. | Was a key pressed?, Pressed key, Is this key held down?, Read what is typed |
| **Bluetooth module** | Talks to a phone without wires. It passes letters on to the board and sends the phone what the board writes. | Did Bluetooth data arrive?, Letter from Bluetooth, Text from Bluetooth, Write to Bluetooth |

### Sensors (14)

They measure the world and tell the board.

| Part | What it does | Blocks |
| --- | --- | --- |
| **Distance sensor** | Sends a sound we cannot hear and waits for it to come back. The time tells the distance. | Distance |
| **Temperature and humidity sensor** | Measures the temperature and humidity of the air (DHT11). It can be read once a second. | Temperature or humidity |
| **Light sensor (LDR)** | Its resistance falls when there is more light. It measures how bright the room is. | Light value |
| **Sound sensor** | It has a microphone. Its digital pin changes when it hears a loud sound. | Is there a sound?, Sound value |
| **Line sensor** | Shines light on the ground below it and tells black from white. | Is there a black line? |
| **Temperature sensor (NTC)** | Its resistance falls when it gets warm, so it can measure temperature. | Temperature (NTC) |
| **Temperature sensor (LM35)** | It turns temperature into voltage: 0.01 volts for every degree. | LM35 value |
| **Obstacle sensor** | Tells when something is in front of it. It uses infrared light, which we cannot see. | Is there an obstacle? |
| **Soil moisture sensor** | Goes into the earth and measures how wet it is. Dry earth gives a bigger number. | Soil moisture |
| **Motion sensor (PIR)** | It notices when a person or an animal moves in front of it. | Is something moving? |
| **Tilt sensor** | It tells you when it is tilted. A small ball rolls inside it. | Is it tilted? |
| **Water level sensor** | The more of its lines are in the water, the bigger its number. | Water level |
| **Colour sensor** | It sees the colour of what is in front of it. It shines its own light and measures what comes back. | Is it this colour?, Colour value |
| **Rain sensor** | It notices drops of water. The wetter the plate, the smaller the number. | Rain |

### Output parts (8)

They show the result with light, sound and text.

| Part | What it does | Blocks |
| --- | --- | --- |
| **LED** | A small light that shines when current flows through it. The long leg is +, and current enters only there. | Set a pin HIGH or LOW, Brightness or speed |
| **Passive buzzer** | It sounds at the frequency you give it, so it can play notes. | Play a note, Play a beat, Play a melody, Play a short sound |
| **RGB LED** | It holds a red, a green and a blue LED. Mixing their power gives every colour. | Choose a colour, Mix a colour |
| **LED ring** | Eight colour LEDs in a ring. One wire gives each of them its own colour. | One LED of the ring, Mixed colour in the ring, Whole ring, Rainbow, Brightness of the ring, Ring off |
| **Active buzzer** | Makes one fixed tone while its pin is HIGH. It cannot play notes. | Set a pin HIGH or LOW |
| **LCD display** | A display with two rows of 16 letters. It needs only four wires. | Print on the LCD, Move the LCD text, Draw an LCD sign, Put a sign on the LCD, Clear the LCD, LCD light |
| **7-segment display (1 digit)** | Seven light bars form a digit. Each bar is an LED of its own. | Show a digit |
| **7-segment display (4 digits)** | Shows four digits with only two pins. The chip inside does the rest. | Show a number, Clear the display |

### Motors and power (9)

They move things and supply the power for it.

| Part | What it does | Blocks |
| --- | --- | --- |
| **Servo motor** | Turns its arm to the angle you say and holds it there, from 0 to 180 degrees. | Turn the servo |
| **Stepper motor** | It turns step by step. You say by how many degrees. | Turn the stepper motor, Take steps, Speed of the stepper motor |
| **Motor driver** | The pins of the board are too weak for a motor. This part gives it the power of a battery and chooses the direction. | Run the motor, Stop the motor |
| **DC motor** | Turns when it gets power. Swap its legs and it turns the other way. | Run the motor, Stop the motor |
| **Gear motor** | Turns the wheel of a car. The gears inside make it slow but strong. | Run the motor, Stop the motor |
| **Relay** | A switch that opens and closes another circuit with a small signal. Never connect it to mains electricity; use it with batteries only. | Switch the relay |
| **Water pump** | Pushes water through its hose when it gets power. The pins of the board are too weak for it, so a relay switches it. | Switch the relay |
| **Battery (9V)** | Powers parts that need a lot, such as motors. Never let its ends touch each other. | – |
| **5V supply** | Gives 5 volts from the wall socket. It feeds parts that need more than the board can give. | – |

**Also used:** Resistor, Breadboard.

### Code blocks (154)

<details><summary><b>Structure</b> (6 blocks)</summary>

| Block | What it does |
| --- | --- |
| **At the top** | These lines are read before everything else. Variables and libraries go here. |
| **When it starts** | What is inside runs once when the board is switched on. |
| **Repeat forever** | What is inside runs again and again while the board is on. |
| **Note** | A note for yourself. The board does not read it. |
| **Add a library** | Brings ready-made code into your program. Part blocks do this by themselves. |
| **Define a constant** | Gives a name to a value. The value replaces the name before the program is compiled. |

</details>
<details><summary><b>Pins</b> (8 blocks)</summary>

| Block | What it does |
| --- | --- |
| **Pin mode** | Tells whether the pin drives something or reads something. |
| **Set a pin HIGH or LOW** | HIGH puts 5 volts on the pin, LOW makes it 0 volts. Use it to switch an LED. |
| **Brightness or speed** | 0 is off and 255 is full power. It works only on pins 3, 5, 6, 9, 10 and 11. |
| **Is the button pressed?** | The answer is yes while the button is held. Put it into an “if” block. |
| **HIGH or LOW?** | Gives HIGH when there are 5 volts on the pin and LOW when there are none. |
| **A value from 0 to 1023** | Measures the voltage on the pin: 0 for 0 volts, 1023 for 5 volts. |
| **HIGH, LOW** | One of the two states of a pin. HIGH is 5 volts, LOW is 0 volts. |
| **Analog reference** | Chooses which voltage counts as 1023 in analog readings. |

</details>
<details><summary><b>Parts</b> (52 blocks)</summary>

| Block | What it does |
| --- | --- |
| **Did Bluetooth data arrive?** | The answer is yes when a letter from the phone has not been read yet. |
| **Letter from Bluetooth** | Reads the next letter that arrived. Put it in a variable first, because every reading moves on to the next letter. |
| **Text from Bluetooth** | Joins all letters that arrived into one text. It waits 1 second to see whether the text is complete. |
| **Write to Bluetooth** | Sends a text or a number to the phone and starts a new line. |
| **Is it this colour?** | The answer is yes when the thing in front of the sensor has this colour. |
| **Colour value** | Says how much of this colour is in the light that comes back, from 0 to 255. |
| **Temperature or humidity** | Reads the temperature or the humidity. The value changes every two seconds. |
| **Show a digit** | Shows a digit from 0 to 9. Any other number switches the lights off. |
| **Distance** | How many centimetres away the thing in front of it is. It gives -1 when there is nothing. |
| **Joystick value** | A number from 0 to 1023. In the middle it is about 512. |
| **Is the joystick pressed?** | The answer is yes while the stick is pressed. |
| **Was a key pressed?** | The answer is yes when a new key of the keypad was pressed. “pressed key” says which one. |
| **Pressed key** | The sign of the last key that was pressed. Ask “a new key was pressed” first. |
| **Is this key held down?** | The answer is yes while the chosen key is held down. A 3 × 4 keypad has no A, B, C and D. |
| **Read what is typed** | Waits until this many keys were pressed and then gives them as one text. Good for asking for a code. |
| **Run the motor** | The speed goes from 0 to 255. At a very low speed the motor may not turn. |
| **Stop the motor** | Takes the power from the motor. |
| **Print on the LCD** | Puts text where you want it. A row has 16 columns. The old text is not erased. |
| **Move the LCD text** | Moves both rows by one letter. For running text use it with a repeat and a wait. |
| **Draw an LCD sign** | Prepares a small sign such as a heart. Click the picture to draw your own. Another block puts it on the display. |
| **Put a sign on the LCD** | The block that draws the sign has to run first. A sign takes the place of one letter. |
| **Clear the LCD** | Erases everything on the display. |
| **LCD light** | Switches the light behind the display. |
| **Light value** | A number from 0 to 1023. Print it to the serial monitor to see how it changes. |
| **One LED of the ring** | Changes the colour of one LED in the ring. The first LED is number 0, the last one 7. |
| **Mixed colour in the ring** | Mix three lights from 0 to 255 to make your own colour. |
| **Whole ring** | Gives all LEDs in the ring the same colour. |
| **Rainbow** | Puts all colours on the ring. Change the number between 0 and 255 and the rainbow turns. |
| **Brightness of the ring** | From 0 to 255. The app starts with 50. High brightness dazzles and takes a lot of current. |
| **Ring off** | Turns off all LEDs in the ring. |
| **Is there a black line?** | The answer is yes when the ground below the sensor is black. |
| **LM35 value** | A number from 0 to 1023. To get degrees, multiply by 500 and divide by 1023. |
| **Temperature (NTC)** | Turns the value of the sensor into degrees. The resistor next to it has to be 10 kΩ. |
| **Is there an obstacle?** | The answer is yes when something is in front of the sensor. |
| **Is something moving?** | The answer is yes when something moves in front of the sensor. It stays yes for a few more seconds. |
| **Potentiometer value** | A number from 0 to 1023. In the middle it is about 512. |
| **Rain** | A number from 0 to 1023. It is large when dry and gets smaller when wet. |
| **Switch the relay** | While the relay is on, COM is joined with NO. Use it with batteries only, never with mains. |
| **Choose a colour** | Lights the LED in the colour you choose. The pins are red, green and blue. |
| **Mix a colour** | You choose the power of the three colours, each from 0 to 255. |
| **Turn the servo** | 0 is one end, 90 the middle and 180 the other end. Give the arm some time to turn. |
| **Soil moisture** | A number from 0 to 1023. It grows as the earth gets dry. |
| **Is there a sound?** | The answer is yes while there is a loud sound. Sounds are short, so ask often. |
| **Sound value** | A number from 0 to 1023. It rests in the middle and moves quickly with sound. |
| **Turn the stepper motor** | Turns the motor by this angle. The program waits until it has finished. |
| **Take steps** | 2048 steps are a full turn, 512 steps a quarter. The program waits until the motor has finished. |
| **Speed of the stepper motor** | Write a number from 1 to 15. The app starts with 10. When it is faster, the motor trembles and cannot turn. |
| **Is the switch on?** | The answer is yes while the switch is on. Put it into an “If” block. |
| **Is it tilted?** | The answer is yes when the sensor is tilted. It does not say by how many degrees. |
| **Show a number** | Puts a number on the 4-digit display. |
| **Clear the display** | Switches off all lights of the 4-digit display. |
| **Water level** | A number from 0 to 1023. It grows as the water rises. |

</details>
<details><summary><b>Time</b> (4 blocks)</summary>

| Block | What it does |
| --- | --- |
| **Wait** | The program stops for this long. 1000 milliseconds are 1 second. |
| **Wait until** | The program stops here until the answer is yes, for example until a button is pressed. |
| **Wait very briefly** | A microsecond is a thousandth of a millisecond. |
| **Time passed** | Gives the time since the board was switched on. Use it to measure time without waiting. |

</details>
<details><summary><b>Sound</b> (4 blocks)</summary>

| Block | What it does |
| --- | --- |
| **Play a note** | The buzzer sounds until it plays another note or is stopped. |
| **Play for a while** | The sound stops by itself. The program goes on without waiting. |
| **Play a beat** | A whole beat is 1 second, a half beat is half of it. The program waits until the note has ended. |
| **Stop the sound** | Makes the buzzer silent. |

</details>
<details><summary><b>Melodies</b> (2 blocks)</summary>

| Block | What it does |
| --- | --- |
| **Play a melody** | Plays all notes of the song one after the other. The program waits until the song has ended. |
| **Play a short sound** | Plays a ready sound of a few notes for games and alarms. The program waits until it has ended. |

</details>
<details><summary><b>Logic</b> (7 blocks)</summary>

| Block | What it does |
| --- | --- |
| **If** | What is inside runs when the answer is yes. |
| **Choose by value** | Looks at a value and runs the part that matches it. |
| **Compare** | Compares two values. The answer is yes or no. |
| **Two questions together** | “and” needs both to be true, “or” needs only one. |
| **The opposite** | Turns yes into no and no into yes. |
| **True, false** | One of the two answers to a question. |
| **One of two values** | Gives one of two values, depending on the answer. |

</details>
<details><summary><b>Loops</b> (7 blocks)</summary>

| Block | What it does |
| --- | --- |
| **Repeat** | Repeats what is inside as many times as you write. |
| **Count** | Changes the counter in every round. You can use it in the blocks inside. |
| **Repeat while** | Repeats as long as the answer is yes. |
| **Repeat until** | Repeats while the answer is no and stops when it is yes. |
| **Do, then ask** | Does it once first and asks afterwards. |
| **Leave the loop** | Ends the repetition at once. |
| **Next round** | Skips the remaining blocks and starts the next round. |

</details>
<details><summary><b>Variables</b> (6 blocks)</summary>

| Block | What it does |
| --- | --- |
| **Create a variable** | A variable is a named box that keeps a value. Created inside a block, it can be used only there. |
| **Variable** | Gives the value in the box. |
| **Set a value** | Puts a new value in place of the old one. |
| **Change** | Adds to the value in the box, or subtracts, multiplies or divides. |
| **One up, one down** | Changes the value by 1. Use it for counting. |
| **Change the type** | Converts a value to another type. Choose “float” to divide with decimals. |

</details>
<details><summary><b>Math</b> (9 blocks)</summary>

| Block | What it does |
| --- | --- |
| **Number** | A number. |
| **Calculate** | Adds, subtracts, multiplies and divides. % gives the remainder. Whole numbers divide into a whole number. |
| **Random number** | Picks a different number each time. Both ends can come up. |
| **Shuffle the random numbers** | Use it once so the board does not pick the same numbers after every start. The value of an unused analog pin works well. |
| **Change the range** | For example, it shrinks a value between 0 and 1023 to one between 0 and 255. |
| **Limit** | Keeps a value between two limits. |
| **Smaller or larger** | Gives one of two numbers. |
| **Absolute value** | A calculation with one number. |
| **Power** | Multiplies a number by itself as often as you write. |

</details>
<details><summary><b>Lists</b> (8 blocks)</summary>

| Block | What it does |
| --- | --- |
| **Create a list** | Keeps several values under one name. Separate them with commas. |
| **Create an empty list** | Makes a list whose values are filled in later. |
| **Create a table** | A list with rows and columns. |
| **Read from a list** | Counting starts at 0, so the first item is item 0. |
| **Write to a list** | Changes one value of a list. Counting starts at 0. |
| **Length of a list** | Tells how many values the list has. |
| **Read from a table** | Counting starts at 0. |
| **Write to a table** | Changes one value of a table. Counting starts at 0. |

</details>
<details><summary><b>Text</b> (12 blocks)</summary>

| Block | What it does |
| --- | --- |
| **Text** | A value made of letters. |
| **Letter** | A single letter. |
| **Join** | Writes two texts side by side. Numbers work too. |
| **Length** | Tells how many letters the text has. |
| **Letter of a text** | Counting starts at 0. |
| **Part of a text** | It starts at the first number and ends before the second. Counting starts at 0. |
| **Find in a text** | Gives the place where it was found, or -1. |
| **Replace in a text** | Changes every match inside a text variable. |
| **Tidy a text** | Changes the text variable itself. |
| **Compare texts** | Capital and small letters count as different. |
| **Turn into a number** | Makes a number out of the digits in a text. |
| **Test a letter** | Asks what kind of letter it is. |

</details>
<details><summary><b>Functions</b> (5 blocks)</summary>

| Block | What it does |
| --- | --- |
| **Function** | Collects the blocks of one job under a name. One block runs them all. |
| **Run a function** | Runs the blocks inside the function. |
| **Result of a function** | Runs the function and gives the value it returns. |
| **Return a value** | Ends the function and gives its result. |
| **Leave** | Ends the function at once. |

</details>
<details><summary><b>Serial monitor</b> (8 blocks)</summary>

| Block | What it does |
| --- | --- |
| **Start the serial monitor** | Starts the talk between board and computer. Both sides need the same speed. |
| **Print** | Writes to the serial monitor and stays on the same line. |
| **Print a line** | Writes to the serial monitor and goes to a new line. |
| **Send to graph** | Draws the value as a line in the graph. The name tells the lines apart. |
| **Did data arrive?** | The answer is yes when the computer has sent something. |
| **Read from serial** | Gives what the computer has sent. |
| **Read up to a letter** | Gives everything up to the letter you write. \n is the end of a line. |
| **Send a byte** | Sends the number as a single byte, not as text. |

</details>
<details><summary><b>Advanced</b> (13 blocks)</summary>

| Block | What it does |
| --- | --- |
| **Interrupt** | Runs the function the moment the pin changes, whatever the program is doing. |
| **Remove an interrupt** | The pin no longer runs the function. |
| **Interrupts on, off** | Use it to hold interrupts back for a short time. |
| **Pulse length** | Measures how many microseconds the pin stays in this state. |
| **Shift out** | Sends a byte bit by bit over two pins. |
| **Shift in** | Reads a byte bit by bit over two pins. |
| **Read a bit** | Gives one digit of the number in binary. The rightmost is bit 0. |
| **Write a bit** | Makes one bit of a variable 0 or 1. |
| **Set or clear a bit** | Makes one bit 1 or 0. |
| **Bit operation** | Works with the bits of two numbers. |
| **Flip the bits** | Turns every 0 bit into 1 and every 1 into 0. |
| **List of states** | Lets you work with names instead of numbers. Separate them with commas. |
| **Structure** | Puts variables that belong together under one name. |

</details>
<details><summary><b>C++</b> (3 blocks)</summary>

| Block | What it does |
| --- | --- |
| **C++ line** | Write a command that has no block in C++. |
| **C++ value** | Write a value that has no block in C++. |
| **C++ definition** | For classes, objects and anything else that goes at the top. |

</details>
<!-- /lists -->

## State of the project

Adablok is new; this is a first version to try out. It runs on Windows only for now.

All examples are tested in the simulation. Uploading has been tried on a real Mega 2560. The Uno, the Nano and most parts have not been tried on real hardware yet, so reports are welcome.

## Build it yourself

You need 64-bit Windows, [Node.js](https://nodejs.org) 24 and an internet connection for the first setup.

```
git clone https://github.com/hsyn-snmz/adablok.git
cd adablok
npm ci
npm run fetch-tools
npm run build
npx electron .
```

`fetch-tools` downloads the Arduino compiler, the libraries and the CH340 driver (about 400 MB on the disk) and checks each file. `npm run dev` starts the app for development, `npm run installer` makes the installer in `release`.

## Bugs and wishes

Open an [issue](https://github.com/hsyn-snmz/adablok/issues) or write to **hsyn_snmz@windowslive.com**.

Developer: **Hüseyin Sönmez**

## Licence

Adablok is free software under the [GNU General Public License 3.0](LICENSE). It uses other open source projects, among them Electron, React, Blockly, avr8js, three.js and arduino-cli; their licences are in `THIRD-PARTY-LICENSES.txt` beside the installed app.

Arduino is a trademark of Arduino SA. Adablok is an independent project and does not belong to Arduino.

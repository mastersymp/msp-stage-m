/* The How to Use guide. The app shows it (? Help, or F1) and tools/build-manual.js prints the same text in the PDF manual.
   Plain HTML: p, ul, ol, li, b, i, kbd. Each section is [id, title, html]. Change it here whenever the app changes, then run npm run manual. */
const HELP_SECTIONS=[
['quick','Quick start',`
<p>MSP StageM draws your stage plot, shows it from any seat, and writes the tech rider from it. Five steps get you from nothing to a finished rider:</p>
<ol>
<li><b>Start a plot.</b> Click <b>New</b> and pick a starting point: a blank stage, indoors or outdoors, or a filled-in example. Type a name for it at the top.</li>
<li><b>Set the stage.</b> In <b>Plot settings</b> on the right, type the width, depth and deck height of your stage.</li>
<li><b>Add the gear.</b> Click anything in the <b>Gear</b> list on the left. It lands in the middle of the view, so drag it to its place. Mics, monitors and lights also go into the lists below the stage.</li>
<li><b>Look at it.</b> Use the buttons above the stage to see it from above, from the front, from a seat in 3D, or as a 3D model.</li>
<li><b>Send it.</b> Open <b>Tech rider</b>, add your contacts and times, and click <b>PDF</b>. For drawings, lists and files, click <b>Import/Export</b>.</li>
</ol>
<p>Click <b>Save</b> to keep the plot in this browser.</p>
<p><b>Want to see one first?</b> Choose <b>New → Church Sunday with lights</b> or <b>Outdoor band</b>. They are examples, so change or delete anything you like.</p>`],

['window','The window and its panels',`
<p>The gear is on the left, the stage is in the middle with the lists below it, and the settings are on the right. Click the drawing to work on it.</p>
<ul>
<li><b>Resize a panel:</b> drag its edge. Double-click the edge to put it back to its usual size.</li>
<li><b>Hide a panel:</b> click <b>Gear</b>, <b>Lists</b> or <b>Settings</b> at the top right. Click again to bring it back.</li>
<li><b>Only the stage:</b> press <kbd>F</kbd>, or click the corners button beside those three. Press it again to bring your panels back.</li>
<li><b>Zoom and move:</b> scroll or pinch to zoom, drag empty space to move the drawing, and click <b>Fit</b> to see all of it.</li>
<li><b>Undo and redo:</b> use the arrows at the top, or <kbd>Ctrl</kbd> <kbd>Z</kbd> and <kbd>Ctrl</kbd> <kbd>Shift</kbd> <kbd>Z</kbd> (⌘ on a Mac).</li>
</ul>
<p><b>On a phone or tablet</b> the stage stays on screen and one panel at a time opens beside or below it. Tap <b>Gear</b>, <b>Lists</b> or <b>Settings</b> to swap panels.</p>
<p>StageM follows the light or dark setting of your computer or phone. The drawing itself is always on white, so it looks the same on screen and on paper.</p>`],

['views','The views',`
<p>Every view shows the same plot, so a change in one shows in all of them.</p>
<ul>
<li><b>Top 2D:</b> the stage plot from above, with the audience at the bottom. Stage right is on the left of the drawing. This is the best view for laying things out.</li>
<li><b>Audience 2D:</b> the stage straight on, with heights to scale. Drag items sideways, and drag hanging gear up or down to set its height.</li>
<li><b>Audience 3D:</b> the stage from a seat. Drag to look around and scroll to zoom. Choose <b>My seat</b>, <b>Back, raised</b> or <b>From the stage</b>, which shows what the performers see.</li>
<li><b>3D model:</b> the whole space from outside. Drag to turn it, scroll to zoom, and hold <kbd>Shift</kbd> while you drag to slide it. Click an item to select it, then drag it to move it. <b>Overview</b>, <b>Side</b> and <b>Above</b> are ready-made angles.</li>
<li><b>Photo:</b> your plot laid over a photo of the real stage. See <i>Photo view</i>.</li>
<li><b>Tech rider:</b> the document you send to the venue. See <i>Tech rider</i>.</li>
</ul>
<p><b>Pick your seat.</b> In Top 2D, drag the eye marker to any seat, or type its position and eye height under <b>Plot settings → Audience seat for the 3D view</b>. In My seat, the arrow keys move you half a metre at a time.</p>
<p><b>What shows.</b> Above the 2D views, tick <b>Lighting</b> and <b>Beams</b> to show or hide the lights and their beams. Above the 3D views you can also set the <b>House lights</b> (<b>Daylight</b> outdoors) and the <b>Haze</b>, and tick <b>Audience</b> for a crowd and <b>Names</b> for labels. Beams show best with the house lights low and some haze.</p>
<p>The 3D views need a browser with 3D graphics (WebGL) switched on. If they can't start, StageM says so and the 2D views still work.</p>`],

['gear','Adding and moving gear',`
<p>Click an item in the <b>Gear</b> list to add it. Type in <b>Find gear</b> to search. The list covers mics and DIs, monitors, PA, lighting, video and drapes, band, drum pieces, staging, room and seating, power, outdoor items and notes.</p>
<ul>
<li><b>Move:</b> drag it. The arrow keys nudge it one snap step, or half a metre with <kbd>Shift</kbd>.</li>
<li><b>Turn:</b> press <kbd>R</kbd> for 15° (<kbd>Shift</kbd> <kbd>R</kbd> goes back), or drag the round handle. Hold <kbd>Shift</kbd> while dragging for any angle.</li>
<li><b>Resize:</b> drag the square handle. Hold <kbd>Shift</kbd> to keep its proportions.</li>
<li><b>Duplicate:</b> <kbd>Ctrl</kbd> <kbd>D</kbd>. <b>Remove:</b> <kbd>Del</kbd>.</li>
</ul>
<p>Click an item to open it under <b>Selected</b> on the right. There you can type its label, notes, exact position, size, height, rotation and colour. Names move to a free spot when something is in the way.</p>
<ul>
<li><b>Height of item</b> is how tall it is. <b>Raised above surface</b> lifts it off whatever it stands on. Hanging gear has its height off the floor instead.</li>
<li><b>Risers, steps, ramps and boxes carry what stands on them,</b> so a drum kit placed on a riser is at the right height in the audience and 3D views.</li>
<li><b>Lock in place</b> stops an item from being dragged by accident. You can still change it in the panel.</li>
<li><b>To front</b> and <b>To back</b> decide what is drawn on top.</li>
<li>For speakers, amps and people, the small arrow shows which way they face.</li>
</ul>
<p><b>Notes on the drawing.</b> Under <b>Notes</b> in the gear list there is a text label, an area you can colour in, and an arrow.</p>`],

['lists','Input list and monitor mixes',`
<p>The lists below the stage fill themselves in. Every mic, DI and playback you add becomes a row in the <b>Input list</b>, and every wedge, in-ear pack and fill a row in <b>Monitor mixes</b>.</p>
<ul>
<li>Type straight into the list: channel, source name, stand, phantom power (48 V) and notes. The plot changes with it.</li>
<li><b>Number channels</b> gives a number to every input that has none, starting at the back of the stage. Numbers you typed stay as they are. Stereo items get two channels, such as 7/8.</li>
<li>The input list is sorted by channel number, and the monitors by mix number.</li>
<li>Click into a row and its item is highlighted on the stage.</li>
<li><b>Copy list</b> copies all the lists, ready to paste into a message or a spreadsheet.</li>
</ul>`],

['lights','Lighting',`
<p>Lights are in the <b>Lighting</b> section of the gear list, with trusses, bars, towers and stands. For a head start, click <b>Add an example rig for this stage</b> in <b>Plot settings</b>, then change it to match yours.</p>
<ul>
<li><b>Hang a light:</b> in Top 2D, drop it on a truss or lighting bar. It takes the truss's height, and from then on it moves, turns and rises with the truss.</li>
<li><b>Aim it:</b> select the light and drag the target at the end of the dashed line. Or use <b>Point at</b> to aim it at centre stage, the audience, the back wall, or a person or instrument on the plot.</li>
<li><b>Colour and beam:</b> pick a light colour, the intensity and the beam angle. Untick <b>Light is on</b> to see the stage without it.</li>
<li><b>Mounted on:</b> choose Truss, Stand or Floor. The trim height is measured from the audience floor, not from the deck.</li>
</ul>
<p><b>The Lighting list</b> below the stage has every fixture with its unit number, colour, beam, height, DMX address and power. <b>Number and patch</b> fills in the unit numbers and DMX addresses that are missing, starting with the lights nearest the audience, and keeps the ones you typed. Addresses in red overlap another fixture or run past 512.</p>
<p><b>Check the figures.</b> Watts and DMX channel counts start as typical values. Replace them with the ones in your fixtures' manuals before you rely on the power total or the patch.</p>
<p>StageM plans the lighting. It doesn't send DMX. To run the lights, send the plot to MSP StageQ (see <i>Working with MSP StageQ</i>).</p>`],

['stage','Stage, room and surroundings',`
<p>Click an empty part of the plot, or <b>Plot settings</b> on the right, to change the space itself. Choose <b>Indoor</b> or <b>Outdoor</b> at the top.</p>
<ul>
<li><b>Stage shape:</b> rectangle, thrust, curved front, trapezoid, fan, octagon, round or L-shape. Or click <b>Drag the stage corners</b> and make your own: drag a corner to move it, drag a small dot to add a corner, and press <kbd>Del</kbd> to remove the selected one. Click <b>Done shaping</b> when you finish.</li>
<li><b>Deck height:</b> type it with its unit, such as <i>0.7 m</i> or <i>2 ft</i>. If you leave it empty, StageM estimates it from the number of steps.</li>
<li><b>Steps:</b> how many, how deep, how wide, and whether they go all the way round.</li>
<li><b>Room or site:</b> the space at the sides, behind the stage and for the audience, the ceiling or roof height, and how much the floor rises to the back. <b>Drag the room walls</b> (or <b>Drag the site outline</b>) gives it any shape.</li>
<li><b>Colours and surfaces:</b> the deck, steps, walls and floor each have a colour, and the stage and floor can be wood, carpet, tiles or checkered in 3D.</li>
<li><b>Outdoors</b> there is also a canopy, the time of day, the wind and the sun.</li>
</ul>
<p>Build everything else from <b>Room &amp; seating</b>, <b>Space</b> and <b>Outdoor</b> in the gear list: walls, doors, windows, pillars, pews, rows of chairs, balconies, boxes of any size, buildings, trees and more.</p>
<p><b>Drawing.</b> At the bottom of Plot settings, choose metres or feet, the label size, the grid and the snap distance, and what is printed on the plot. Changing the units converts every measurement.</p>`],

['photo','Photo view',`
<p>Lay the plot over a photo of the real stage, so lights go where they really hang. You need the real width and depth of the stage.</p>
<ol>
<li><b>Take the photo</b> from the audience, with all four corners of the deck in it. Stand back and as high as you can. Use the original photo from the phone, because it carries details of the lens that a screenshot or a photo sent through a chat app loses.</li>
<li>Open <b>Photo</b> and choose <b>Take a photo</b> or <b>Choose a photo</b>.</li>
<li>In <b>1. Line up</b>, drag the four markers onto the corners of the deck, left and right as you see them. Check the stage width, depth and deck height on the right. When it says <i>Good match</i>, the green outline sits on the real stage.</li>
<li>In <b>2. Place lights</b>, drag each light and truss to where it is in the photo. Put the trusses in first. A light dropped on a truss hangs there.</li>
</ol>
<ul>
<li><b>Place one by one</b> names each light in turn, and you tap where it is.</li>
<li><b>How far back a light is:</b> drag the ring on the floor below it.</li>
<li><b>Mark a known height too</b> if the photo was taken from about deck level, or if heights look wrong. Put the two blue markers straight up from the back corners, at a height you have measured.</li>
<li><b>The front corners aren't in the photo:</b> tick this to line up with the back corners only. How far forward the lights hang is then a rougher guess.</li>
<li><b>Darken photo</b> makes the lights easier to see, and <b>Other gear</b> shows the rest of the plot.</li>
</ul>
<p>The photo stays in this browser and isn't sent anywhere. A plot file from <b>Import/Export</b> carries the photo with it. In Import/Export, <b>On your photo</b> saves the picture with your lights drawn on it.</p>`],

['stageq','Working with MSP StageQ',`
<p>MSP StageQ runs the show, and StageM draws the stage for it. One file takes the whole stage across: gear, risers, speakers, LED walls, the room, lights, trusses and DMX addresses. From StageQ, StageM opens a lighting template: a <code>.stageqlx</code> file from StageQ 1.13.1 or newer, or <code>.stageqlights</code> from older versions.</p>
<ol>
<li><b>In StageQ,</b> choose <b>File → Save Lighting Template…</b></li>
<li><b>In StageM,</b> choose <b>Import/Export → Bring in lights…</b> (it is also in the Photo view's panel) and pick that file. A whole StageQ show (<code>.stageq</code>) works too. Add the lights to the plot you have open, or start a new plot with a stage the size StageQ has.</li>
<li><b>Place the lights</b> in any view.</li>
<li>Choose <b>Import/Export → StageQ file…</b>, read the summary and download the <code>.stageqlx</code> file.</li>
<li><b>In StageQ,</b> open your show and choose <b>File → Open StageM Plot…</b> This needs StageQ 1.14.0 or newer.</li>
</ol>
<p>Your lights move to where they are on the plot, and the gear and room show in StageQ's 2D and 3D views. Cues, songs, looks and the Live page stay as they are, and Undo in StageQ puts the old layout back.</p>
<p><b>Bring the lights in from StageQ before you send them back.</b> That is how StageQ knows they are the same lights. Lights made only in StageM are matched by DMX address, then by name. Any that don't match arrive as new ones. If a new light would run into another light's DMX channels, StageQ offers a free address. Type that address here too, so both apps agree.</p>
<p><b>After the plot opens,</b> StageQ lists what came in correctly, what to check and what didn't come in right.</p>
<p><b>Pick a light's model in either app.</b> Patch it in StageQ first and bring it in, and it keeps its model, mode and channels. Or select the light here and type its <b>Make and model</b>, choosing from the list where you can. For a light that is new to your show, StageQ looks it up when you open the plot, shows you what it found, and asks for the mode. It never picks one without showing you. A light with no model arrives with plain channel names. A light already in your show keeps the model and channels it has there.</p>
<p>Text, areas and arrows drawn on the plan stay in StageM. StageQ 1.13.1 and older can load only the lights and trusses from the file, with <b>File → Load Lighting Template…</b>, and that replaces the lights in the show. StageQ 1.13.0 and older don't list <code>.stageqlx</code> files, so first change the end of the file's name from <code>.stageqlx</code> to <code>.stageqlights</code>.</p>`],

['library','Gear library',`
<p>Click <b>Gear library</b> to change what is in the gear list. No new version of the app is needed.</p>
<ul>
<li><b>New item:</b> give it a name and choose what it <b>looks and works like</b>. Then set its size, colour and section, and for a light its beam, DMX channels and power.</li>
<li><b>Edit</b> a built-in item to make it match yours. <b>Reset</b> puts the original back.</li>
<li><b>Copy</b> makes a new item from an old one. <b>Hide</b> takes a built-in item you never use out of the gear list.</li>
<li><b>From the plot:</b> select an item you have set up and click <b>Save to gear library</b>.</li>
</ul>
<p><b>Lists of gear.</b> <b>Export spreadsheet (CSV)</b> gives you the whole library, apart from gear that came from a rider, to edit in Excel, Numbers or Google Sheets. <b>Import…</b> reads it back: items with the same name are updated and new ones are added. <b>Export library file</b> saves only your own items and changes, to use on another device or to share.</p>
<p>The library is kept in this browser. Your own gear also travels inside every plot file that uses it, so the plot opens correctly on another device.</p>`],

['palette','Rider Palette',`
<p>Give StageM a tech rider and it makes a palette of just that gear. Each icon keeps its channel, mic, mix and count, so you only have to place it.</p>
<p>In the <b>Gear</b> list, click <b>Make a palette from a rider</b>. Once you have one, the button says <b>Rider Palette…</b> It is also in the <b>Tech rider</b> view, and in <b>Gear library</b> as <b>From a tech rider…</b> There are three ways in, with the smoothest first:</p>
<ol>
<li><b>Fill it in step by step.</b> Pick the kind of show and tick what it needs, and StageM asks only about that. The buttons in each step add common gear with one click, such as a drum kit with its eight mics. Skip anything you don't need. In the last step you can add parts you left out, or download your answers as a rider in PDF or Word.</li>
<li><b>Use StageM's fillable PDF.</b> This is good for a band or a venue. Click <b>Get the PDF</b>, answer the same questions about the show, and send them the file. They type in the boxes, save it and send it back, and you upload it here. There is a <b>Word file</b> too.<br><b>Tell the band:</b> if Chrome asks when you download the filled-in PDF, pick <b>With your changes</b>. <b>Without your changes</b> gives a blank form.</li>
<li><b>Upload any other rider:</b> a PDF, Word (.docx), Excel (.xlsx), CSV or text file, a scan or a photo. Click the upload box or drop the file on it. You can also paste the text.</li>
</ol>
<p><b>Check the gear.</b> Before anything is saved, StageM lists what it found, with the items it is unsure of at the top. Correct the names and counts, change what an item looks like if the icon is wrong, and untick what you don't want. Lines it didn't recognise are at the bottom, each with an <b>Add</b> button. If the rider has contacts and notes, they can fill the empty parts of this plot's tech rider. Then click <b>Make palette</b>.</p>
<p><b>Place it.</b> Click an icon to put it on the stage. The number on it shows how many are on the plot and how many the rider asks for, such as 1/4. Use <b>Show</b> at the top of the gear list to switch between <b>All gear</b> and each rider.</p>
<ul>
<li><b>Riders that weren't made with StageM</b> can come in with mistakes or gaps, so check them against the original.</li>
<li><b>Scans and photos</b> need the most checking, above all the channels and counts. Use a sharp, straight photo in good light. StageM reads printed English best.</li>
<li><b>Handwritten riders may need editing.</b> Handwriting is often misread, so check every line against the original.</li>
<li><b>Reading pictures offline:</b> the first scan or photo loads about 7 MB, so open one while you have internet. After that it works without. Word, Excel and text files, and most PDFs, work offline from the start.</li>
<li><b>A newer version of a rider:</b> give the palette the same name and it takes the place of the old one.</li>
<li><b>Delete a rider</b> under <b>Your riders</b> in the same window. Its gear stays on the plot you have open.</li>
</ul>
<p>Riders are read on your device and aren't sent anywhere. Your answers and palettes are kept in this browser.</p>`],

['rider','Tech rider',`
<p>Open <b>Tech rider</b> above the stage. The drawings, input list, monitors, PA, backline, lighting and power come from the plot and change when it does. You add the rest on the right, under <b>Rider details</b>.</p>
<ul>
<li>Type the artist or production, the version and the paper size.</li>
<li>Fill in the <b>Contacts</b> and the <b>Schedule</b>. Rows you leave empty don't print.</li>
<li>Write notes under any section, such as who supplies the mics or how many people are needed for load-in.</li>
<li>Untick a section to leave it out. A section with nothing in it is left out by itself.</li>
<li>Under <b>Stage plot</b>, choose which drawings to include.</li>
</ul>
<p>Then click <b>PDF</b>, <b>Word</b>, <b>Print</b> or <b>Copy text</b> above the page. (<b>Rider Palette…</b> beside them does the opposite: it turns a rider you were sent into gear to place.) Choose Word if the venue or the artist needs to edit it.</p>
<p>The rider is saved with the plot. It holds the names and phone numbers you type, so check who you send the plot file to.</p>`],

['export','Importing and exporting',`
<p>Click <b>Import/Export</b> at the top. Choose the paper and the image size first, because they apply to everything below them.</p>
<ul>
<li><b>Full pack:</b> one PDF with all four views and the input, monitor and lighting lists. This is the one to send to the crew.</li>
<li><b>Tech rider:</b> PDF, Word, plain text, or straight to the printer.</li>
<li><b>Views:</b> each view as PNG, JPG or PDF. The two 2D views also come as SVG, which stays sharp at any size. The 3D model also comes as a GLB file for other 3D programs.</li>
<li><b>Lists:</b> inputs and monitors, lighting and DMX, and a count of all the gear, as CSV for a spreadsheet.</li>
<li><b>Plot file (JSON):</b> the whole plot, to keep as a backup or open on another device.</li>
<li><b>To bring things in:</b> <b>Open a plot file…</b> opens a plot someone sent you, and <b>Bring in lights…</b> reads the lights from StageQ.</li>
</ul>
<p><b>Lists beside the top view</b> puts the lists next to the stage plot, so one page has everything. In a PDF, lists that are too long for that go on pages of their own, where they stay easy to read. The full pack always gives the lists their own pages. Keep the box ticked for the pack too, or it leaves out the inputs and monitors.</p>`],

['files','Saving, backups and sharing',`
<p><b>Save</b> keeps the plot in this browser, on this device. <b>Plots</b> lists everything you have saved: open it, make a copy to change for another show, or delete it.</p>
<ul>
<li><b>Work you haven't saved is kept too.</b> Close StageM and open it again, and the plot you were on comes back. If a tab was closed with unsaved work in it, StageM offers it to you the next time.</li>
<li><b>To move a plot to another device, or send it to someone,</b> use <b>Import/Export → Plot file (JSON)</b>. They open it with <b>Import/Export → Open a plot file…</b> and then click Save.</li>
<li><b>Keep plot files of anything that matters.</b> Clearing the browser's data deletes the plots saved in it. A plot file is safe wherever you put it.</li>
<li><b>If the browser's storage is full,</b> StageM says so and offers to save the plot as a file. It also warns you before an update, or before you close it, if your latest changes could not be kept. Delete old plots to make room.</li>
</ul>
<p>Your plots, photos and gear are not sent anywhere. They leave your device only when you export them.</p>`],

['install','Install, offline and updates',`
<p>StageM is free and runs in the browser. Install it and it gets its own icon and window, like any other app, and opens with no internet. Go to <b>mastersymp.github.io/msp-stage-m/app</b> and press <b>Install</b> at the top.</p>
<ul>
<li><b>Chrome and Edge on a computer, and Android:</b> the browser asks if you want to install StageM. Say yes.</li>
<li><b>iPhone and iPad:</b> Apple doesn't let a page install itself, so the button shows you the steps. In Safari, tap <b>Share</b>, then <b>Add to Home Screen</b> (it can be under <b>View More</b>), then <b>Add</b>.</li>
<li><b>Safari on a Mac:</b> choose <b>File → Add to Dock</b>, then <b>Add</b>.</li>
</ul>
<p>The Install button goes away once StageM is installed. Open the app once at home before you go to a venue with no signal.</p>
<p><b>On an iPhone or iPad, and in Safari on a Mac,</b> the installed app starts empty, because Apple keeps it separate from the browser. To bring a plot over, choose <b>Import/Export → Plot file (JSON)</b> in the browser, then <b>Import/Export → Open a plot file…</b> in the app.</p>
<p><b>Updates.</b> When there is a new version, a bar offers it. Click <b>Update now</b>: the app reloads and your plots stay. To check by hand, open <b>Settings → About</b> on the right and click <b>Check for updates now</b>. You can turn off the update message and the splash screen there too. Clicking the StageM logo at the top left opens the same settings.</p>
<p><b>Beta.</b> A new version can come out as a beta first, and is then marked Beta. It has the newest features but has had less testing, so check your exports before a show.</p>`],

['tips','Tips and fixing problems',`
<ul>
<li><b>Measure the stage first.</b> Heights, sight lines and the Photo view are only as good as the width, depth and deck height you type.</li>
<li><b>Check the sight lines.</b> Put your seat in the worst spot in the room and look at Audience 3D. You will soon see whether the pulpit hides the drummer.</li>
<li><b>Make a copy for each show.</b> In <b>Plots</b>, click <b>Copy</b>, so the plot from the last show stays as it was.</li>
<li><b>Lock what is finished,</b> such as walls and risers, so it doesn't move while you place smaller things.</li>
</ul>
<p><b>If something isn't right:</b></p>
<ul>
<li><b>I can't find the stage.</b> Click <b>Fit</b>.</li>
<li><b>The gear list or the settings have gone.</b> Press <kbd>F</kbd>, or click <b>Gear</b>, <b>Lists</b> or <b>Settings</b> at the top.</li>
<li><b>An item won't move.</b> Select it and untick <b>Lock in place</b>.</li>
<li><b>A light doesn't follow its truss.</b> Its height is too different from the truss's. Drop it on the truss again in Top 2D, with <b>Mounted on</b> set to Truss.</li>
<li><b>No beams.</b> Tick <b>Beams</b>, and in 3D turn the house lights down and the haze up.</li>
<li><b>A rider won't open.</b> Old Word files (.doc) and PDFs with a password can't be read. Save it as .docx or as a PDF without a password. If an iPhone photo (HEIC) won't open, save it as a JPEG.</li>
<li><b>3D is slow.</b> Untick <b>Audience</b> and <b>Beams</b>, or close other tabs.</li>
<li><b>My saved plots are gone.</b> They are in the browser they were saved in, so try that browser and device first.</li>
</ul>`],

['bugs','Report a bug',`
<p>Something went wrong? Open <b>Settings → About</b> and click <b>Report a bug…</b>, then say what happened and what you were doing. Add your email or phone only if you would like a reply.</p>
<p><button class="btn primary" type="button" data-act="report">Report a bug…</button></p>
<ul>
<li><b>You see exactly what goes,</b> and nothing is sent until you press <b>Send report</b>.</li>
<li><b>What is sent:</b> what you typed, the StageM version, your browser and type of device, and a random ID that limits how many reports one browser can send. Unless you untick it, it also has the window size, the view you were on, the number of items on the plot and any recent error messages.</li>
<li><b>What is not sent:</b> your plot, its contacts, your photos and your gear.</li>
<li><b>No internet, or no answer?</b> StageM keeps the report on this device and sends it when it can. To delete it instead, open <b>Report a bug…</b> again.</li>
</ul>
<p>Reports go to a private Google Sheet belonging to MasterSym Productions, and are emailed to us. As with any website, Google can see the internet address a report came from. It isn’t written in the sheet.</p>`],
];
/* [what it does, [keys]]. Ctrl is ⌘ on a Mac. */
const HELP_KEYS=[
['Anywhere',[['Open this guide',['F1']],['Undo',['Ctrl','Z']],['Redo',['Ctrl','Shift','Z']],['Save',['Ctrl','S']],['Hide or bring back the panels',['F']],['Close a window',['Esc']]]],
['With an item selected',[['Turn 15°',['R']],['Turn back 15°',['Shift','R']],['Nudge by one snap step',['Arrows']],['Nudge by half a metre',['Shift','Arrows']],['Duplicate',['Ctrl','D']],['Remove',['Del']],['Deselect',['Esc']]]],
['While dragging',[['Turn to any angle (round handle)',['Shift']],['Keep the proportions (square handle)',['Shift']],['Slide the 3D model',['Shift']]]],
['In the 3D views, with nothing selected',[['Move your seat, look around, or turn the model',['Arrows']]]],
['While shaping the stage or room',[['Remove the selected corner',['Del']],['Finish',['Esc']]]],
];
const helpKeysHTML=()=>`<p>On a Mac, <kbd>Ctrl</kbd> is <kbd>⌘</kbd>.</p>`+HELP_KEYS.map(([t,rows])=>`<h4>${t}</h4><table>${rows.map(([what,keys])=>`<tr><td>${what}</td><td>${keys.map(k=>`<kbd>${k}</kbd>`).join(' ')}</td></tr>`).join('')}</table>`).join('');

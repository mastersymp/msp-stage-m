/* The lights MSP StageQ knows, so a light's model can be typed here in the words StageQ will find: maker, then each model with
   the channel counts of its modes. It is StageQ's renderer/fixtures/library.json cut down to names. When it is behind StageQ's
   list nothing breaks: StageQ looks up whatever was typed, and asks.
   From the Open Fixture Library, https://open-fixture-library.org:

MIT License

Copyright (c) 2017 Florian & Felix Edelmann

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE. */
const SQ_MODELS=[
  ["5Star Systems",[["Spica 250M",[14,16]]]],
  ["Abstract",[["Twister 4",[2,3]]]],
  ["Acoustic Control",[["PAR 180 COB 3in1",[7]]]],
  ["ADB",[["ALC4",[5]],["Europe 105",[1]],["WARP/M",[34]]]],
  ["AFX",[["LMH460Z",[15]]]],
  ["Alien Pro",[["Alien S",[2,3,4,7]]]],
  ["American DJ",[["12P Hex IP",[6,7,8,13]],["18P HEX IP",[6,7,8,13]],["7P HEX IP",[6,7,8,13]],["Auto Spot 150",[6]],["Boom Box Fx2",[3,19]],["COB Cannon Wash",[3,4,5,6,7,9,10]],["Crazy Pocket 8",[1,9,17]],["Dekker LED",[2,8]],["Dotz Par",[3,4,5,9]],["Encore LP12Z IP",[6,9,10,12,15,18]],["Encore Profile 1000 WW",[1,2,3]],["Flat Par QA12",[1,2,3,4,5,6,7,8]],["Flat Par QA12XS",[1,2,3,4,5,6,7,8]],["Fog Fury Jett Pro",[1,2,3,7,9]],["Galaxian 3D",[5]],["Illusion Dotz 4.4",[12,14]],["Inno Pocket Beam Q4",[10,11,13]],["Inno Pocket Fusion",[2,6,8,9,11]],["Inno Pocket Spot",[9,11]],["Inno Spot Pro",[14]],["Mega Bar 50RGB RC",[1,2,3,4,5,6,7]],["Mega Bar 50RGB",[1,2,3,4,5,6,7]],["Mega Bar RGBA",[4,6,7,9]],["Mega Hex Par",[6,7,8,11,12]],["Mega Par Profile Plus",[4,5,6,9,10]],["Mega TRIPAR Profile Plus",[4,5,6,9,10]],["Mega TRIPAR Profile",[1,2,3,4,5,6,7]],["MOD HEX100",[6,7,8,11,12]],["Pocket Pro",[11,13]],["Quad Phase HP",[4]],["Revo 4 IR",[4]],["Revo Burst",[4]],["Revo Sweep",[3]],["Saber Spot RGBW",[3,4,5,6,7,8,9,11,12]],["Starbust",[12]],["Stinger II",[2,9]],["Stinger Spot",[9,11]],["Ultra Hex Bar 12",[6,7,8,12]],["UV Eco Bar",[3]],["VBar Pak",[1,2,3,4,5,6,7,8]],["Vizi Q Wash7",[17,19,23]],["Vizi Spot LED Pro",[12,14]],["XS 400",[16,18]]]],
  ["Ape Labs",[["LightCan",[3,4,8]]]],
  ["Aputure",[["LS C300d",[5]],["LS 1200D Pro",[1,2,5,6,7]],["LS 300x",[6]],["LS 600D Pro",[6]],["LS 600D",[1,5,6]],["LS 600X Pro",[2,6,7]],["Nova P300c",[2,3,4,5,6,7,10]]]],
  ["ARRI",[["Broadcaster 2 Plus",[4]],["L10-C",[3,5,6,8,10,12,14,16]],["L5-C",[3,5,6,8,10,12,14,16]],["L7-C",[3,5,6,8,10,12,14,16]],["Skypanel S120C",[7,9,10,12,14,16,18,20]],["Skypanel S30C",[7,9,10,12,14,16,18,20]],["Skypanel S360C",[7,9,10,12,14,16,18,20]],["Skypanel S60C",[7,9,10,12,14,16,18,20]]]],
  ["Astera",[["AX3 Lightdrop",[3,4,5,6,7,13,21]],["FP1 Titan Tube",[3,4,5,6,7,8,13,15,63]],["FP2 Helios Tube",[3,4,5,6,7,8,13,31]],["FP3 Hyperion Tube",[3,4,5,6,7,8,13,31,127]],["FP5 NYX Bulb",[3,4,5,6,7,8,13]]]],
  ["Audibax",[["Boston 60",[9,11]]]],
  ["Ayra",[["Compar 20",[2,3,6]],["TDC Triple Burst",[1,3,9]]]],
  ["Ayrton",[["Diablo-S",[34,36,56]],["Diablo-TC",[34,36,56]],["MagicBlade FX",[19,22]]]],
  ["BeamZ",[["H2000 Faze Machine",[2]],["Panther 7R",[16]],["PLS25 Par",[6]],["Triple Flex Centre Pro LED",[7,8]]]],
  ["Betopper",[["Mini Moving Head LM70S",[9,14]]]],
  ["Big Dipper",[["LP001",[8]],["LS90",[16]]]],
  ["Bitfocus",[["Companion v2.0",[3]]]],
  ["Blizzard",[["HotBox EXA",[3,6,8,10,11]],["HotBox RGBW",[3,4,5,8,9]],["Lil' G",[11]],["MAX L",[1,2,3,4,6]],["Puck RGBAW",[3,5,12]],["RokBox RGBW",[3,4,5,8,9]]]],
  ["BoomToneDJ",[["Crazy Spot 30",[8,10]],["PAR-56-RGB-LED",[3,7]],["SilentPAR 12x10W 5in1",[5,9]],["SilentPAR 12x10W 6in1",[6,10]],["SilentPAR 12x3W 3in1",[3,7]],["SilentPAR 5x10W 5in1",[5,9]],["SilentPAR 5x10W 6in1",[6,10]],["SilentPAR 5x3W 3in1",[3,7]],["SilentPAR 7x10W 5in1",[5,9]],["SilentPAR 7x10W 6in1",[6,10]],["SilentPAR 7x3W 3in1",[3,7]],["Xtrem LED",[3,6]]]],
  ["Briteq",[["BEAM FURY-1",[12,14]],["BEAMSPOT1-DMX FC",[4,5,6,7]],["BT-COLORAY 120R",[4,6,7]],["BT-COLORAY 18FCR",[4,6,7]],["BT-COLORAY 60R",[4,6,7]],["BT-LEDROTOR",[5,12]],["BT-STAGEPAR 6in1",[1,2,3,4,8,9]],["BTX-Cirrus II",[20,29]],["BTX-Titan",[17,24,25]],["COB Slim 100-RGB",[3,4,6]],["PRO BEAMER ZOOM INDOOR",[3,4,5,6,7,12,17]],["PRO BEAMER ZOOM OUTDOOR",[3,4,5,6,7,12,17]]]],
  ["cameo",[["Auro Beam 150",[5,11,19]],["Auro Spot 100",[5,13,22]],["Auro Spot 200",[5,13,22]],["Auro Spot 300",[5,15,24]],["Auro Spot 400",[5,19,27]],["Auro Spot Z300",[17,20]],["Flash Matrix 250",[1,2,3,5,9]],["Flat PAR Can RGB 10 IR",[2,3,6]],["Flat PAR Can Tri 5x 3W IR",[2,3,6]],["Flat PAR Can Tri 7x 3W IR",[2,3,6]],["Flat Pro 18",[2,3,5,8]],["Flat Pro Flood 600 IP65",[2,3,6,9,11]],["Flat Pro Flood IP65 Tri",[2,3,6]],["Gobo Scanner 80",[9,12]],["Hydrabeam 100",[3,6,9,12,14]],["Hydrabeam 300 RGBW",[6,10]],["Hydrabeam 400 RGBW",[6]],["Instant Air 1000 Pro",[1]],["Instant Air 2000 Pro",[1]],["Instant Hazer 1500 T Pro",[2]],["IODA 1000 RGB",[4,11]],["IODA 400 RGY",[4,11]],["IODA 600 RGB",[4,11]],["Multi FX Bar",[2,5,29]],["Multi PAR COB 1",[3,4,5,6,7,8]],["NanoSpot 120",[5,9,11]],["Outdoor PAR Tri 12",[2,3,6]],["Q-Spot 40 CW",[3]],["Q-Spot 40 RGBW",[2,3,4,9]],["ROOT PAR 6",[2,3,4,5,6,7,8,9,11,12]],["Steam Wizard 1000",[4]],["Steam Wizard 2000",[4]],["STORM",[10]],["Thunder Wash 100 RGB",[1,2,3,4,6]],["Thunder Wash 100 W",[1,2,3]],["Thunder Wash 600 RGB",[1,2,3,4,6]],["Thunder Wash 600 RGBW",[1,2,3,4,7]],["Thunder Wash 600 W",[1,2,3,5]],["TS 100 WW",[1,3,5]],["TS 200 FC",[1,3,6,12,14]],["TS 60 RGBW",[3,4,5,7,13]],["Zenit W600",[2,3,4,8,10,15]],["Zenit Z120",[3,4,5,9,10,11,17]]]],
  ["Chauvet DJ",[["COLORband PiX IP",[3,4,7]],["COLORband PiX",[3,4,7]],["COREpar UV USB",[1,5]],["DMX-4",[1,2,4]],["EVE P-100 WW",[1,2,4]],["EVE P-130 RGB",[3,4,9]],["Freedom H1",[6,8,12]],["Geyser RGB",[8]],["GigBAR 2",[3,11]],["Hurricane 1600",[1]],["Hurricane Haze 1DX",[1]],["Hurricane Haze 2D",[2]],["Intimidator Spot 110",[6,12]],["Intimidator Spot 160",[5,11]],["Intimidator Spot 260",[8,14]],["Kinta X",[2]],["LED PAR 64 TRI-B",[3,7]],["Megastrobe FX12",[2,5]],["MotionDrape LED",[8]],["SlimPAR 64 RGBA",[4,8]],["SlimPAR 64",[3,7]],["SlimPAR Pro H USB",[6,7,12]],["SlimPAR Pro QZ12",[5,6,11]],["SlimPAR Pro RGBA",[4,5,10]],["SlimPAR Pro W",[3,4,9]],["SlimPAR Q12 BT",[4,8]],["SlimPAR T12 BT",[3,7]],["SlimPAR T12 USB",[3,8]],["WashFX",[7]]]],
  ["Chauvet Professional",[["COLORado 1 Solo",[9,12,17]],["COLORado 2 Solo",[9,12,17]],["COLORado 3 Solo",[9,12,17]],["COLORado M Solo",[9,12,17]],["COLORdash Batten-Quad 6",[4,6,10]],["COLORdash S-Par 1",[4,6,11]],["Ovation F-915VW",[4,6,7,9,13,16,18]],["Rogue R1 Wash",[14,15,19,21]],["Rogue R2 Wash",[15,17,22]],["Vesuvio RGBA",[9]]]],
  ["Chroma-Q",[["Color Force II 12",[1]],["Color Force II 48",[1]],["Color Force II 72",[1]]]],
  ["Cinetec",[["PAR 18x15W RGBWA",[5,9]]]],
  ["Clay Paky",[["A.leda B-EYE K10",[21,35]],["A.leda B-EYE K20",[21,35]],["Alpha Spot QWO 800",[32,36]],["Sharpy",[16,20]],["Show-Batten 100",[18]],["Spheriscan",[29,33]]]],
  ["CLF",[["Hera",[3,4,5,6,7,8,11,13]]]],
  ["Coemar",[["ProSpot 250 LX",[16]]]],
  ["Contest",[["irLED64 18x12SIX",[2,4,5,6,7,8,9]],["IrLEDFLAT 5x12SIXb",[2,4,5,6,7,8,9]]]],
  ["Czgor",[["36W RGB Par",[7]]]],
  ["Dedolight",[["DLED4-BI",[2]],["DLED7-BI",[2]]]],
  ["Desisti",[["SoftLED 4 VW",[3]],["SoftLED 8 VW",[3]]]],
  ["DMG Lumière",[["MAXI MIX",[3,4,7,12,13,16,20]],["MINI MIX",[3,4,7,12,13,16,20]],["SL1 MIX",[3,4,7,12,13,16,20]]]],
  ["DTS",[["Scena LED 150",[1,2,4,5]],["XR1200 WASH",[16]],["XR4 Spot",[13,17]]]],
  ["Elation",[["ACL 360 Roller",[17,19]],["CUEPIX Blinder WW2",[1,2,3,4]],["CUEPIX Blinder WW4",[1,2,4,5,7,9]],["Design LED Par Zoom",[8]],["FUZE PAR Z60IP",[4,5,6,7,8,9,10,12,13]],["Platinum HFX",[17,19,26]],["Platinum Seven",[24,31]],["Platinum Spot 15R Pro",[21,23,34]],["Proteus Hybrid",[24,26,37]],["Sixbar 1000",[6,7,11,13]],["SIXPAR 100IP",[6,7,8,12]],["SIXPAR 100",[6,7,8,12]],["SIXPAR 200 IP",[6,7,8,12]],["SIXPAR 200 WMG",[6,7,8,12]],["SIXPAR 200",[6,7,8,12]],["SIXPAR 300 IP",[6,7,8,12]],["SIXPAR 300 WMG",[6,7,8,12]],["SIXPAR 300",[6,7,8,12]],["UNI BAR",[1]],["ZW19",[14,22]]]],
  ["Eliminator Lighting",[["Stealth Beam",[5,17]],["Stealth Spot",[5,15]],["Stealth Wash Zoom",[5,16]],["VF1600 EP",[1]]]],
  ["EMPiRE Lighting",[["8x 3W LED Spider Effect",[10,14]]]],
  ["Epsilon",[["Duo Q-Beam Bar",[1]]]],
  ["Equinox",[["Gigabar",[3,5,7,8]],["RGB Power Batten",[2,3,4,7]]]],
  ["ETC",[["ColorSource PAR Deep Blue",[1,3,5,6]],["ColorSource PAR",[1,3,5,6]],["ColorSource Spot Deep Blue",[1,3,5,6]],["ColorSource Spot",[1,3,5,6]],["fos/4 PD16",[1,3,7,10,11]],["fos/4 PD24",[1,3,7,10,11]],["fos/4 PD8",[1,3,7,10,11]],["fos/4 PL16",[1,3,7,11,12]],["fos/4 PL24",[1,3,7,11,12]],["fos/4 PL8",[1,3,7,11,12]],["Source 4WRD Color II",[6]],["Source Four LED Series 2 Daylight HD",[6,7,15,16]],["Source Four LED Series 2 Lustr",[6,7,10,15,16]],["Source Four LED Series 2 Tungsten HD",[6,7,8,15,16]],["Source Four LED Series 3 Daylight HDR",[1,3,7,10,11]],["Source Four LED Series 3 Lustr X8",[1,3,7,11,12]]]],
  ["Eurolite",[["EDX-4",[1,4]],["LED 7C-7 Silent Slim",[3,5,7,9,12]],["LED B-40",[3,10,22]],["LED Bar-12 QCL RGBA Bar",[2,4,5,6,9]],["LED Bar-3 HCL Bar",[2,3,4,6,10]],["LED Bar-6 QCL RGBW",[2,4,5,6,9]],["LED Big PARty Spot",[6]],["LED Big PARty TCL Spot",[5]],["LED FE-1500",[9]],["LED H2O",[5]],["LED ML-56 RGBW",[4,6]],["LED PAR-56 TCL",[3,5]],["LED PARty Spot",[6]],["LED PARty TCL Spot",[5]],["LED PIX-12 HCL",[4,6]],["LED PIX-144",[3,5,6]],["LED PS-4 HCL",[4,10]],["LED SLS-12 BCL",[2,3,4,5]],["LED SLS-5 BCL",[2,3,4,5]],["LED SLS-6 UV Floor",[2,4]],["LED SVF-1",[2]],["LED THA-100F MK2",[1,3]],["LED THA-100F",[1,3]],["LED Theatre COB 200 RGB+WW",[3,4,5,6,10]],["LED TL-3 RGB+UV",[3,4,8]],["LED TL-4 QCL",[3,4,8]],["LED TMH-14",[11,17]],["LED TMH-17",[9,11]],["LED TMH-18",[1,16]],["LED TMH-7",[11]],["LED TMH-8",[5,14]],["LED TMH-9",[4,12]],["LED TMH-W36",[15]],["LED TMH-X12",[13,15]],["LED TMH-X25",[16]],["LED Z-200 TCL",[6]],["MD-2030",[1]],["Multiflood Pro IP SMD RGBW",[4,5,7,13,15]],["N-150",[4]],["TMH XB-130",[11,14]],["TS-2 DMX-Scanner",[5]]]],
  ["Event Lighting",[["Par12x12",[2,3,6,8,12]],["Par5x12",[2,3,6,8,12]]]],
  ["Evolight",[["Colours Archspot 54 RGB",[3,4,5,6,7,12]]]],
  ["Explo",[["Gasprojector GX2",[2]],["X2 Wave Flamer",[6]]]],
  ["Eyourlife",[["LED RGBW 54x3 Par64",[8]]]],
  ["Fiilex",[["P3 Color",[3,5,6,8,9,10,11,12,14,16,20]]]],
  ["Flash Professional",[["LED Moving Head 150W",[17,20]],["LED PAR 64 COB 300W RGBWAUV",[8,10]],["LED PAR 64 SLIM 7x10W RGBW Mk2",[3,4,6,7,8]]]],
  ["FOS Technologies",[["Cyclone RGB II",[3,9]]]],
  ["Fovitec",[["600XB",[2]]]],
  ["Fractal Lights",[["PAR LED 7x10W",[4,8]],["PAR LED 7x12W",[5,9]],["PAR LED 7x9W",[3,7]]]],
  ["Fun Generation",[["LED Pot 12×1W RGBW",[4,6,8]],["LED Pot 12x1W QCL RGB WW 15°",[4,6,8]],["LED Pot 12x1W QCL RGB WW 40°",[4,6,8]],["PicoBeam 30 Quad LED",[3,8,13]],["PicoBeam 60 COB RGBW",[3,8,13]],["PicoBlade FX 4x10W RGBW",[7,11,14]],["PicoSpot 20 LED",[5,9,11]],["PicoSpot 45 LED",[5,9,11]],["PicoWash 40 Pixel Quad LED",[3,8,13,25]],["SePar Hex LED RGBAW UV",[6,8,10]],["SePar Quad LED RGB UV",[2,4,6,8]],["SePar Quad LED RGBW",[2,4,6,8]]]],
  ["Futurelight",[["DJ-Scan 250",[6]],["DMH-75.i LED Moving Head",[12,14,16,18]],["PRO Slim PAR-7 HCL",[3,6,8,12]],["SC-250 Scanner",[6]],["STB-648 LED Strobe SMD 5050",[2]]]],
  ["Galaxis",[["G-Flame",[1]]]],
  ["Gantom",[["Precision DMX",[3,7]]]],
  ["Generic",[["4-Channel Dimmer Pack",[1,2,4]],["CMY Fader",[3,6,9]],["Color Temperature Fader",[2,4]],["CW/WW Fader",[2,4,6]],["Desk Channel",[1,2,3]],["DRGB Fader",[4,5,6,8,12]],["DRGBW Fader",[5,6,7,10,15]],["GRBW Fader",[4,8,12]],["Pan/Tilt Fader",[2,4,6]],["RGB Fader",[3,6,9]],["RGBA Fader",[4,8,12]],["RGBD Fader",[4,5,6,8,12]],["RGBW Fader",[4,8,12]],["RGBWAUV Fader",[6,12]],["RGBWW Fader",[5,10,15]],["Strobe",[2]]]],
  ["Ghost",[["IP Spot Bat",[6,10]],["IP Spot Pro",[9]]]],
  ["GLP",[["Force 120",[8]],["impression FR1",[16]],["impression Laser",[20]],["impression Spot One",[20,24,31]],["Impression X4 Bar 10",[19,33,34]],["JDC1",[11,14,17,23]],["KNV Arc",[10,23,35]],["KNV Cube",[10,23,35]]]],
  ["Griven",[["Kolorado 4000",[2,5]]]],
  ["Gruft",[["Ventilator",[5]]]],
  ["Hazebase",[["base*hazer*pro",[2]]]],
  ["Hive Lighting",[["Bee 50-C",[4,5,8]],["Bumble Bee 25-CX",[4]],["Hornet 200-C",[4,5,8]],["Hornet 200-CX",[4]],["Super Hornet 575-C",[4,5,8]],["Wasp 100-C",[4,5,8]],["Wasp 100-CX",[4]]]],
  ["Hong Yi",[["HY-G60",[11]]]],
  ["HSL",[["40W Beam Spot Light RGBW",[7,11]]]],
  ["Ibiza light",[["LP64 LED-PROMO",[7]],["LS-005LED",[4]],["LED PAR CAN 12x3W 3-in-1 RGB",[7]]]],
  ["Ignition",[["2bright Par 18 IP",[2,3,6,9,11]],["LED Accu PAR",[1,2,3,4,6,8]],["Strip Blinder X",[1,2,5]],["Teatro LED Spot 100 FR",[2,6]],["Teatro LED Spot 100 PC",[2,6]]]],
  ["Ikan",[["Stryder SFB150",[2]]]],
  ["Infinity",[["iW-340 RDM",[15,21,28]],["iW-720 RDM",[14,16]]]],
  ["JB Systems",[["iMove 5S",[5]],["iRock 5C",[5]],["Twin Effect Laser",[1,10]]]],
  ["JB-Lighting",[["JBLED A7",[12,15,16,19]],["Varyscan P7",[24,26,31]]]],
  ["KAM",[["GoboTracer",[9,11]]]],
  ["Kelvin",[["Epos 300",[4,5,7,8,10,12,15,17,18,31]]]],
  ["Kino Flo",[["Celeb 250 LED DMX",[2,3,4,5,6,7,8,9,10,12,13,15,17]],["Celeb 450 LED DMX",[2,3,4,5,6,7,8,9,10,12,13,15,17]],["Celeb LED 201 DMX",[2]]]],
  ["LaluceNatz",[["18LEDs Par Light",[4,7]],["DJ Lights",[8]]]],
  ["Laserworld",[["CS-1000RGB",[11]],["DS-1000RGB",[12]],["EL-400RGB MK2",[9]],["ShowNET",[19,34]]]],
  ["LEDJ",[["Slimline 12Q5 RGBA",[2,3,4,7]],["Slimline 12Q5 RGBW",[2,3,4,7]]]],
  ["LEP-LASER",[["Diamond PRO 2.8",[12]]]],
  ["LIGHT SKY",[["Aurora",[33]]]],
  ["Light4me",[["LED PAR 18x3W UV",[7]]]],
  ["lightmaXX",[["CLS Nano COB",[4,7]],["DJ Scan LED",[7]],["Easy Wash Quad LED",[8,13]],["LED Blinder 4",[8]],["LED Nano PAR",[8]],["LED Par 56",[4]],["LED PAR 64 COB 100W RGB",[3,5]],["Platinum Mini TRI-PAR",[6]],["Vector Haze 1.0",[2]],["Vector Pixel BAR 18x 15W RGBWA",[10]],["Vega BAT-1",[3,4,6,10]],["Vega Zoom Wash",[16]]]],
  ["Lite-Tek",[["Beam 230",[16]]]],
  ["Litecraft",[["WashX.21",[4,6,11]],["WashX.432 sw",[2]]]],
  ["LiteGear",[["LiteMat Plus 1",[2,4,8]],["LiteMat Plus 2",[2,4,8]],["LiteMat Plus 2L",[2,4,8]],["LiteMat Plus 3",[2,4,8]],["LiteMat Plus 4",[2,4,8]],["LiteMat Plus 8",[2,4,8]],["LiteTile Plus 4",[2,4,8]],["LiteTile Plus 8",[2,4,8]],["S2 LiteMat 1",[2,4,8]],["S2 LiteMat 2",[2,4,8]],["S2 LiteMat 2L",[2,4,8]],["S2 LiteMat 3",[2,4,8]],["S2 LiteMat 4",[2,4,8]]]],
  ["Lixada",[["Mini Gobo Moving Head Light",[9,11]]]],
  ["Look Solutions",[["Cryofog",[3]],["Viper NT",[2]]]],
  ["Lupo",[["ActionpanelPRO Dual Color",[2,3,4,6]],["ActionpanelPRO Full Color",[3,4,6,7,8,14,16]],["Superpanel Full Color 60",[3,4,6,7,8,14,16]],["SuperpanelPRO Dual Color 60 Hard",[2,3,4,6]],["SuperpanelPRO Dual Color 30",[2,3,4,6]],["SuperpanelPRO Full Color 30",[3,4,6,7,8,14,16]],["UltrapanelPRO Dual Color 60 Hard",[2,3,4,6]],["UltrapanelPRO Full Color 60 Hard",[3,4,6,7,8,14,16]],["UltrapanelPRO Dual Color 30",[2,3,4,6]],["UltrapanelPRO Full Color 30",[3,4,6,7,8,14,16]]]],
  ["MagicFX",[["PSYCO2JET",[1,3,4]],["SMOKEJET",[9]],["Stage Flame",[2]]]],
  ["Mark",[["MBAR 381 IP",[3,4,6,9]],["SUPERBAT LED 72",[6,10]]]],
  ["Martin",[["Atomic 3000",[1,3,4]],["MAC 250 Beam",[13,19]],["Mac 250 Krypton",[14,17]],["MAC 250 Wash",[13,19]],["MAC 600",[10,12,14]],["MAC 700 Wash",[16,23]],["MAC Aura",[14,25]],["MAC Axiom Hybrid",[23]],["MAC Encore Performance",[38]],["MAC Viper AirFX",[20,33]],["MAC Viper Performance",[32,40]],["MAC Viper Wash (DX)",[18,24]],["Magnum 2500 HZ",[1]],["Mania SCX500",[6,8]],["MX-10 Extreme",[13]],["RoboScan 812",[5,7]],["Rush MH 2 Wash",[12]],["Rush MH 3 Beam",[19]],["Rush MH 5 Profile",[16]],["Rush MH 7 Hybrid",[21]],["Rush PAR 2 RGBW Zoom",[5,9]],["Rush Scanner 1 LED",[16]]]],
  ["Mczaithum",[["GM-12LM Light Bar",[6,9,16,18]]]],
  ["MDG",[["ATMe",[3]],["Hazer ATMOSPHERE APS",[2]],["theONE Atmospheric Generator",[5]]]],
  ["Mega LED Lighting",[["LED PAR Light-372",[4,8]],["ZOOM 360",[12,16]]]],
  ["MegaLite",[["Framebot 600",[39]],["MW1",[11,14,18]],["Spotbot LED CMY 300",[21,26]],["Washbot LED CYMK 300",[20,23]]]],
  ["Minuit Une",[["IVL Carré",[25,45]]]],
  ["Nicols",[["LED BAR 123 FC IP",[3,7]],["PAT 252",[5]]]],
  ["Oase",[["Varionaut 400",[2]]]],
  ["Orion Effects Lighting",[["ORCAN2",[7]]]],
  ["Panasonic",[["PT-RZ120",[4,11]],["PT-RZ120L",[4,11]]]],
  ["Phocea Light",[["Box LEDs Batterie 6x15W",[6,10]],["PAR 18x12W IP65",[5,9]]]],
  ["Power Lighting",[["Wash 84W",[9,13,14]]]],
  ["PR LIGHTING",[["XS 250 Spot",[12,16,18]]]],
  ["Prolights",[["DIAMOND19",[18,19,20,32]],["PIXPAN16",[3,5,7]],["POLAR3000",[3,5]],["SMARTBAT",[4,6,10]],["V700SPOT",[16,22]]]],
  ["QTX",[["Lux Ld01",[4,5,12,13]],["LUX-LD30W",[10]]]],
  ["Renkforce",[["GM107",[5,13]]]],
  ["Robe",[["ColorSpot 2500E AT",[24,32]],["DJ Scan 250 XT",[6]],["Robin 300E Wash",[15,17,20]],["Robin 600E Spot",[23,25,32]],["Robin LEDBeam 100",[9,14,19,35,37]],["Robin LEDBeam 150",[15,16,22]],["Robin LEDWash 600",[10,15,21]],["Robin ParFect 150",[11,17]],["Robin T1 Profile",[33,49,53]],["ROBIN Viva CMY",[26,32]],["Spot 160 XT",[6,7,9]]]],
  ["Robert Juliat",[["613SX",[1]]]],
  ["Rockville",[["RockPAR50",[3,6]]]],
  ["SGM",[["P-5",[3,4,6,8,9,10]]]],
  ["Shehds",[["18x12W RGBW Par",[4,8]],["LED Flat Par 12x3W RGBW",[8]],["LED Flat Par 18x18W",[6,10]],["LED Flat Par 54x3W",[7]],["LED Flat Par 7x18W RGBWA+UV Light",[6,9,10]],["LED Par 18x18W",[6,10]],["LED Spot 60W",[9,11]]]],
  ["Showline",[["SL NITRO 510C",[6]]]],
  ["Showlite",[["LB-4390",[3,5]]]],
  ["ShowPRO",[["Apollo",[3,4,6,10]],["Litebar H9",[6,9,11]]]],
  ["Showtec",[["Accent Spot Q4 RGBW",[4,6,12]],["Archi Painter 24/8 Q4",[2,4,6,8]],["Atmos 2000",[1]],["Club PAR 12/4 RGBW",[4,9]],["Club Par 12/6 RGBWAUV",[6,11]],["Compact Par 18",[1,3,4,6]],["Compact Par 7 Tri",[3,4,8]],["DIM-4LC",[1,2,4]],["Dominator",[9]],["Explorer 250 Wash",[16]],["Horizon 8",[3,4,5,6,7,11,17]],["Kanjo Spot 60",[8,10]],["Kanjo Wash RGB",[8,14]],["LED Blinder 2 COB",[1,2,3,4]],["LED Light Bar RGB V3",[2,3,4,7]],["Performer 2500",[1,2,3,6,8]],["Phantom 140 LED Beam",[8,14]],["Phantom 25 LED Wash",[6,15]],["Phantom 3R Beam",[10,14]],["Phantom 50 LED Spot",[8,13]],["Phantom Matrix FX",[10,18]],["Pixel Bar 12 MKII",[3,4,7]],["Shark The Meg Hybrid One",[8,16,18]],["Sunraise LED",[4]],["Sunstrip Active MKII",[1,2,5]],["XS-1 RGBW",[9,16]]]],
  ["Showven",[["Sparkular Fall (BT04)",[2]],["Sparkular (BT01)",[2]]]],
  ["Silver Star",[["MX-Indigo 6000XE",[12,15]]]],
  ["Skypix",[["Ribalta Beam",[10]]]],
  ["Smoke Factory",[["Data II",[2]],["Tour Hazer II",[2]]]],
  ["Solaris",[["SMART 36",[6]]]],
  ["Solena",[["Max Par 20",[7]],["Mini Par 12",[5,8]]]],
  ["SoundLight",[["3204R-H",[4]]]],
  ["Stage Right",[["Mini Beam RGBW",[11,13]],["Stage Wash 7x10W LED Moving Head",[9,14]]]],
  ["Stairville",[["AF-180 LED Fogger",[7]],["AF-250",[1]],["AFH-600",[1]],["BEL6 IP Bar HEX",[6,10]],["CLB5 2P RGB WW Compact LED Bar",[4,8,10,12]],["CX60 Hex",[6,8,10]],["Hz-200 Compact Hazer",[2]],["LED Bar 240/8",[2,3,5]],["LED Flood Panel 150",[3,4,8]],["LED PAR 56",[7]],["LED PAR 64",[7]],["M-Fog 1000",[3]],["M-Fog 1500",[3]],["M-Fog 2500",[3]],["maTrixx SC-100",[4]],["MH-100",[9,14]],["MH-X20",[6,11]],["MH-X25",[6,12]],["MH-x30 LED Spot",[9,12]],["MH-X50+",[8,14]],["MH-X60",[8,14]],["Octagon Theater 20x6W CW/WW/A",[4,6,9]],["PAR 56",[5]],["Remus HexSpot 515",[2,3,6,9,11]],["RevueLED 120 COB RGBWW",[7]],["RevueLED 120 COB True White",[1,2,3,4]],["SonicPulse LED Bar 05",[4,5,6,11]],["SonicPulse LED Bar 10",[4,5,6,11]],["Stage TRI LED",[2,3,4,7,8]],["VF-1200 DMX VertiFog CO2 FX",[1]],["Wild Wash 132 LED RGB DMX",[1,2,3,4,6]],["Wild Wash 132 LED White DMX",[1,2,3]],["Wild Wash 648 LED RGB DMX",[1,2,3,4,6]],["Wild Wash 648 LED White DMX",[1,2,3,5,7]],["xBrick Quad 16x8W RGBW",[8]],["Z120M Par 64 LED RGBW 120W",[2,3,4,5,6,10]]]],
  ["Starway",[["Servo Color 4K",[15,20]],["SticKolor 1210UHD",[6,8,10]]]],
  ["Studio Due",[["Light Deflector",[4,7]]]],
  ["Sun Star",[["G-2011 / NOVA",[6]]]],
  ["Swit",[["PL-E60D",[2]],["PL-E90D",[2]]]],
  ["Tecshow",[["Nebula 18",[8,11]],["Nebula 6",[6,10]]]],
  ["TIPTOP Stage Light",[["3*10W Battery LED WEDGE PAR",[7]]]],
  ["TMB",[["Solaris Flare",[3,4,6,7,8,10,12,13,16]]]],
  ["Tomshine",[["3 LED Par Light RGBUV",[8]],["80W Mini Gobo Moving Head",[9,11]]]],
  ["U`King",[["B117 Par Can 4in1 RGBW 18 LEDs",[4,8]],["Mini LED Spot 25W",[7,10]],["Par Light B262",[7]],["ZQ-B20 Mini Spider Light",[7,15]]]],
  ["Ultratec",[["Radiance Hazer",[2]]]],
  ["Varytec",[["BAT.PAR 6 RGBUV",[1,4,6,7]],["BAT.PAR 6 RGBWA",[1,5,7,8]],[" Easy Move XS HP Wash 7x8W RGBW",[8,13]],["Giga Bar Frost Pix 8 RGB",[2,3,5]],["Giga Bar HEX 3",[3,4,6,9,11]],["Hero Spot 230",[6,18]],["Hero Wash 340FX RGBW Zoom",[8,16]],["Hero Wash 640FX",[13]],["LED Hellball 3 RGB",[6]],["LED Theater Spot 100",[1,2]],["LED Theater Spot 250 MZ 3200K",[3]],["LED Theatre Spot 120 FC",[4,6,8]]]],
  ["Velleman",[["Aeron 250 II",[8]]]],
  ["Venue",[["Tetra Bar",[3,4,5,6]],["ThinTri64",[3,8]],["TriStrip3Z",[3,6,8]]]],
  ["Visual Effects Inc",[["V-250-1 NovaScan",[6]]]],
  ["VR Stage Lighting",[["Disco Ball",[1]],["Flasher",[1]]]],
  ["WLED",[["WLED",[2,3,4,5,11,15,18]]]],
  ["Yuer",[["Jade Dragon 200W Beam",[11,13]]]]
];
const SQ_BY_NAME=new Map(SQ_MODELS.flatMap(([m,L])=>L.map(([n,c])=>[(m+' '+n).toLowerCase(),{name:m+' '+n,ch:c}])));
const sqModel=t=>SQ_BY_NAME.get(String(t||'').trim().toLowerCase());
const sqModelList=()=>'<datalist id="sqModels">'+[...SQ_BY_NAME.values()].map(o=>`<option value="${esc(o.name)}">`).join('')+'</datalist>';
// A light's model: what was typed for it, or for its gear in the Gear library. A light from StageQ has the one StageQ gave it.
function sqGiven(it){const f=it.sq&&plot.sq&&(plot.sq.fixtures||[]).find(q=>String(q.id)===it.sq);return f&&f.profile==='library'&&f.model?[f.model.manufacturer,f.model.name,f.model.mode&&'('+f.model.mode+')'].filter(Boolean).join(' '):'';}
function modelField(it){const d=TYPES[it.t],has=sqGiven(it);if(has)return `<div class="field"><label for="iModel">Make and model</label><input type="text" id="iModel" value="${esc(has)}" disabled><p class="note">Set in StageQ.</p></div>`;
  const t=it.model||d.make||'',k=sqModel(t),own=it.sq&&plot.sq&&(plot.sq.fixtures||[]).some(q=>String(q.id)===it.sq),n=lights().filter(i=>i.t===it.t&&i!==it&&!sqGiven(i)).length;
  return `<div class="field"><label for="iModel">Make and model</label><input type="text" id="iModel" list="sqModels" maxlength="120" value="${esc(t)}" placeholder="e.g. Martin MAC Aura">${sqModelList()}`+
    (t?`<p class="note" id="iModelNote">${own?'This light came from StageQ, which keeps the channels it has there.':!k?'StageQ will ask which light this is when you open the plot there.':k.ch.length>1?`Its modes use ${k.ch.slice(0,-1).join(', ')} or ${k.ch[k.ch.length-1]} channels. Set DMX channels to the mode your light is in.`:`It uses ${k.ch[0]} channel${k.ch[0]===1?'':'s'}.`}</p>`:'')+
    (it.model&&n?`<button type="button" class="btn" id="iModelAll">Use for every ${esc(d.name)} (${n} more)</button>`:'')+'</div>';}
const setModel=(it,t)=>{const k=sqModel(t);it.model=k?k.name:t.trim().slice(0,120);if(k&&k.ch.length===1)it.dmx=k.ch[0];};

# How to Debug an Application with GDB

!!! abstract "Page Information"
    The information provided on this page has been verified using the following SDK versions and evaluation kits (EVKs):

    - ***HMI SDK v3.5.0.1 (Yocto 5.0.14 (scarthgap), kernel 6.12) using RZ/G3L EVK***
    - ***HMI SDK v3.4.2.0 (Yocto 5.0.14 (scarthgap), kernel 6.1) using RZ/G2L, RZ/G2LC, RZ/G2UL EVK, and RZ/G3E EVKs***

    Last updated: ***Dec. 18, 2026***

This guide describes the use of GDB to debug programs created in C on the EVK.
For more detailed information about GDB, refer to [Debugging with GDB](https://ftp.gnu.org/old-gnu/Manuals/gdb/html_chapter/gdb_toc.html).

You need to connect your PC to the EVK, and you need to install the following terminal program to run and debug the target program on the EVK.

=== "Windows PC"

	[Tera Term (terminal software)](https://github.com/TeraTermProject/teraterm/releases)

	[FTDI VCP driver](https://www.ftdichip.com/Drivers/VCP.htm)

=== "Linux PC"

	[minicom](https://help.ubuntu.com/community/Minicom)

## **Table of Contents**

  - [1. How to use GDB](#1-how-to-use-gdb)
    - [1-1. Give debugging symbols and execute compilation](#1-1-give-debugging-symbols-and-execute-compilation)
    - [1-2. Execute the created program in GDB](#1-2-execute-the-created-program-in-gdb)
    - [1-3. Stops a program running in GDB](#1-3-stops-a-program-running-in-gdb)
    - [1-4. Exit GDB](#1-4-exit-gdb)
    - [1-5. Display GDB help](#1-5-display-gdb-help)
  - [2. Monitor program execution](#2-monitor-program-execution)
    - [2-1. Interrupts the execution of the program](#2-1-interrupts-the-execution-of-the-program)
    - [2-2. Continue program execution](#2-2-continue-program-execution)
    - [2-3. Check the interruption points of the program](#2-3-check-the-interruption-points-of-the-program)
    - [2-4. Execute the program code line by line](#2-4-execute-the-program-code-line-by-line)
    - [2-5. Check the contents of program variables](#2-5-check-the-contents-of-program-variables)
    - [2-6. Change program variables](#2-6-change-program-variables)
    - [2-7. Calls a specific function linked to the program](#2-7-calls-a-specific-function-linked-to-the-program)
    - [2-8. Return from program functions](#2-8-return-from-program-functions)
  - [3. Set breakpoints](#3-set-breakpoints)
    - [3-1. Set breakpoints on specific lines](#3-1-set-breakpoints-on-specific-lines)
    - [3-2. Set a breakpoint in the function](#3-2-set-a-breakpoint-in-the-function)
    - [3-3. Obtain a list of breakpoints](#3-3-obtain-a-list-of-breakpoints)
    - [3-4. Disable breakpoints](#3-4-disable-breakpoints)
  - [4. Set watchpoints](#4-set-watchpoints)
    - [4-1. Set watchpoints for variable writes](#4-1-set-watchpoints-for-variable-writes)
    - [4-2. Set watchpoints for variable reads](#4-2-set-watchpoints-for-variable-reads)
    - [4-3. Set watchpoints for reading and writing variables](#4-3-set-watchpoints-for-reading-and-writing-variables)
    - [4-4. Obtain a list of watchpoints](#4-4-obtain-a-list-of-watchpoints)
    - [4-5. Disable watchpoints](#4-5-disable-watchpoints)
  - [5. Execute call stack](#5-execute-call-stack)
    - [5-1. Obtain a backtrace of the function](#5-1-obtain-a-backtrace-of-the-function)
    - [5-2. Change the stack frame](#5-2-change-the-stack-frame)
    - [5-3. Analyze stack frames](#5-3-analyze-stack-frames)
  - [6. Examples](#6-examples)
    - [6-1. Example 1 of infinite loop analysis](#6-1-example-1-of-infinite-loop-analysis)
    - [6-2. Example 2 of infinite loop analysis](#6-2-example-2-of-infinite-loop-analysis)
    - [6-3. Segmentation Fault Analysis Example](#6-3-segmentation-fault-analysis-example)


## 1. How to use GDB

This chapter explains how to prepare for debugging an application and how to start/stop basic GDB.  

The gdb command is not installed in the HMI SDK environment by default.
To install gdb, you need to build HMI SDK environment after changing configuration.
To build HMI SDK environment, see [Building the HMI SDK with Yocto](../../building_the_hmi_sdk_with_yocto/).
In the build procedure, modify configuration file before you run bitbake command.

=== "RZ/G2L, RZ/G2LC, RZ/G2UL, RZ/G3E"

	1. Open the configuration file
	```bash
	cd ${WORK}/build
	vim conf/local.conf
	```
	{: .dollar }

	2. Add the following settings to the configuration files
	```
	INCOMPATIBLE_LICENSE_EXCEPTIONS:append = " gdb:GPL-3.0-only autoconf-native:GPL-3.0-only bison-native:GPL-3.0-only gettext-native:GPL-3.0-only gnu-config-native:GPL-3.0-only readline:GPL-3.0-only"
	IMAGE_INSTALL:append = " gdb"
	EXTRA_IMAGE_FEATURES:append = " tools-debug"
	```

	3. Run bitbake with gdb alone to make sure no error occurs.
	```bash
	MACHINE=${BOARD} bitbake gdb
	```
	{: .dollar }

	4. Run bitbake to build images (See [Building the HMI SDK with Yocto](../../building_the_hmi_sdk_with_yocto/).)
	5. Create the SDK toolchain. (See [Building the HMI SDK with Yocto](../../building_the_hmi_sdk_with_yocto/).)

=== "RZ/G3L"

	1. Open the configuration file
	```bash
	cd ${WORK}/build
	vim conf/local.conf
	```
	{: .dollar }

	2. Add the following settings to the configuration files
	```
	INCOMPATIBLE_LICENSE_EXCEPTIONS:append = " gdb:GPL-3.0-only autoconf-native:GPL-3.0-only bison-native:GPL-3.0-only gettext-native:GPL-3.0-only gnu-config-native:GPL-3.0-only readline:GPL-3.0-only"
	IMAGE_INSTALL:append = " gdb"
	EXTRA_IMAGE_FEATURES:append = " tools-debug"
	```

	3. Create `meta-rz-demos/recipes-devtools/strace/strace_%.bbappend` and enter the following content:
	```
	EXTRA_OECONF += "--enable-bundled=yes"
	```
	
	4. Add the following to `meta-rz-demos/recipes-apps/home-panel-demo/home-panel-demo_git.bb`.
	```
	do_configure[network] = "1"
	```

	5. Add the following to `meta-flutter/meta-flutter-apps/recipes-graphics/flutter-apps/first-party/flutter-samples-deeplink-store-example_1.0.0.bb`.
	```
	do_compile[network] = "1"
	```

	6. Add the following to `meta-flutter/meta-flutter-apps/recipes-graphics/flutter-apps/first-party/flutter-samples-material-3-demo_1.0.0.bb`.
	```
	do_compile[network] = "1"
	```

	7. Run bitbake with gdb alone to make sure no error occurs.
	```bash
	MACHINE=${BOARD} bitbake gdb
	```
	{: .dollar }

	8. Run bitbake to build images (See [Building the HMI SDK with Yocto](../../building_the_hmi_sdk_with_yocto/).)
	9. Create the SDK toolchain. (See [Building the HMI SDK with Yocto](../../building_the_hmi_sdk_with_yocto/).)

### 1-1. Give debugging symbols and execute compilation

The -g flag must be passed to the compiler to grant debugging symbols.  
Add the -g flag to the Makefile. Add the -O0 flag to disable optimization.

```bash title="Makefile"
APP = testprog
SRC = main.c
all: $(APP)
CC ?= gcc
CFLAGS = -g -O0 -Wall
$(APP):
	$(CC) -o $(APP) $(SRC) $(CFLAGS)
clean:
	rm -rf $(APP)
```
The source code should be the following.
```bash title="main.c"
#include <stdio.h>

int func1(int num)
{
   static int sum = 0;
   sum += num;
   return sum;
}

int main(int argc, char** argv)
{
   int num;
   num = 1;
   while(1){
      if(num > 5000){
         break;
      }
      func1(num);
   }
   return 0;
}
```
Compilation is performed using the SDK toolchain.  
Please install and enable the toolchain. (See [HMI Applications](../../hmi_applications/).)  
Once the toolchain is enabled, run the compilation.
```
make
```

### 1-2. Execute the created program in GDB

You need to transfer the app's executable file and main.c to the EVK board.  
For instructions on how to transfer data to the EVK board, See [HMI Applications](../../hmi_applications/).

Run gdb with the executable file of the transferred app as an argument.
```
# gdb testprog
...
For help, type "help".
Type "apropos word" to search for commands related to "word"...
Reading symbols from testprog...
(gdb)
```
The gdb prompt will be invoked, and the program will run when the run command is executed. When specifying arguments, enter arg1, arg2, and so on.
```
(gdb) run arg1 arg2
Starting program: /root/testprog arg1 arg2
[Thread debugging using libthread_db enabled]
Using host libthread_db library "/usr/lib/libthread_db.so.1".
```

### 1-3. Stops a program running in GDB

To stop the program, use the kill command.
```
(gdb) kill
Kill the program being debugged? (y or n) y
[Inferior 1 (process 46857) killed]
(gdb)
```
To run the program again, execute the run command.
```
(gdb) run
Starting program: /root/testprog arg1 arg2
[Thread debugging using libthread_db enabled]
Using host libthread_db library "/usr/lib/libthread_db.so.1".
```

### 1-4. Exit GDB

To exit GDB, use the quit command.
```
(gdb) quit
```

### 1-5. Display GDB help

If you want to check the help for GDB commands, use the help command.
```
(gdb) help
List of classes of commands:

aliases -- Aliases of other commands.
breakpoints -- Making program stop at certain points.
data -- Examining data.
files -- Specifying and examining files.
internals -- Maintenance commands.
obscure -- Obscure features.
running -- Running the program.
stack -- Examining the stack.
status -- Status inquiries.
support -- Support facilities.
tracepoints -- Tracing of program execution without stopping the program.
user-defined -- User-defined commands.

Type "help" followed by a class name for a list of commands in that class.
Type "help all" for the list of all commands.
Type "help" followed by command name for full documentation.
Type "apropos word" to search for commands related to "word".
Type "apropos -v word" for full documentation of commands related to "word".
Command name abbreviations are allowed if unambiguous.
(gdb)
```

## 2. Monitor program execution

This chapter explains how to interrupt a program while it is running and proceed in the code to check and rewrite the contents of variables.
   

### 2-1. Interrupts the execution of the program

Start the program.
```
(gdb) run
Starting program: /root/testprog
[Thread debugging using libthread_db enabled]
Using host libthread_db library "/usr/lib/libthread_db.so.1".
```
Then Ctrl+C to send a signal and stop execution.
```
^C
Program received signal SIGINT, Interrupt.
0x0000aaaaaaaa0838 in main (argc=1, argv=0xfffffffffba8) at main.c:15
(gdb)
```

### 2-2. Continue program execution

To continue and resume an interrupted program, use the continue command.
```
(gdb) continue
Continuing.
```

### 2-3. Check the interruption points of the program

Use the list command to display the code around the point where the program was interrupted.
```
(gdb) list
10      int main(int argc, char** argv)
11      {
12         int num;
13         num = 1;
14         while(1){
15            if(num > 5000){
16               break;
17            }
18            func1(num);
19         }
20
(gdb)
```

### 2-4. Execute the program code line by line

To execute one line of code at a time with the program suspended, use the next or step command.  
The next command advances the program one line, and if there is a function, it skips over the function call and executes the next code.
```
(gdb) next
main (argc=1, argv=0xfffffffffba8) at main.c:15
15            if(num > 5000){
(gdb) next
18            func1(num);
(gdb) next
15            if(num > 5000){
```
The step command advances the program one line and moves inside the function, if any.
```
(gdb) step
18            func1(num);
(gdb) step
func1 (num=1) at main.c:6
6          sum += num;
```

### 2-5. Check the contents of program variables

To check the contents of a variable, use the print command.
```
(gdb) print num
$1 = 1
(gdb)
```

### 2-6. Change program variables

To change the contents of a variable, use the set command.
```
(gdb) set num = 5001
(gdb)
```

### 2-7. Calls a specific function linked to the program

Use the call command to call any function.
```
(gdb) call func1(1)
$4 = 129431851
(gdb) call func1(1)
$5 = 129431852
(gdb) call func1(2)
$6 = 129431854
(gdb) step
8       }
(gdb) call func1(4)
$7 = 129431858
(gdb) call func1(10)
$8 = 129431868
(gdb) call func1(10)
$9 = 129431878
(gdb)
```

### 2-8. Return from program functions

To terminate execution of a function in the middle of a function and return to the caller, use the finish command.  
The return value is also displayed when the command is executed.
```
(gdb) finish
Run till exit from #0  func1 (num=1) at main.c:6
main (argc=1, argv=0xfffffffffba8) at main.c:15
15            if(num > 5000){
Value returned is $10 = 129431879
(gdb)
```

## 3. Set breakpoints

This chapter describes breakpoints.
A breakpoint is a landmark point at which a program is interrupted at a specific line of code.  
Breakpoints can be set on arbitrary lines of code or functions, and debugging is possible after interrupting the program because of step command or print command.
   
### 3-1. Set breakpoints on specific lines

When set to line
If there is only one source file, specify only the number of lines.
```
(gdb) break 14
Breakpoint 1 at 0x834: file main.c, line 15.
(gdb) run
Starting program: /root/testprog
[Thread debugging using libthread_db enabled]
Using host libthread_db library "/usr/lib/libthread_db.so.1".

Breakpoint 1, main (argc=1, argv=0xfffffffffbc8) at main.c:15
warning: Source file is more recent than executable.
15            if(num > 5000){
(gdb)
```
If there are multiple source files, specify the file name and number of lines.
```
(gdb) break main.c:6
Breakpoint 1 at 0x7e4: file main.c, line 6.
(gdb) run
Starting program: /root/testprog
[Thread debugging using libthread_db enabled]
Using host libthread_db library "/usr/lib/libthread_db.so.1".

Breakpoint 1, func1 (num=1) at main.c:6
warning: Source file is more recent than executable.
6          sum += num;
(gdb)
```

### 3-2. Set a breakpoint in the function

When setting to a function, specify the function name.
```
(gdb) break func1
warning: could not convert 'func1' from the host encoding (ANSI_X3.4-1968) to UTF-32.
This normally should not happen, please file a bug report.
Breakpoint 1 at 0x7e4: file main.c, line 6.
(gdb) run
Starting program: /root/testprog
[Thread debugging using libthread_db enabled]
Using host libthread_db library "/usr/lib/libthread_db.so.1".

Breakpoint 1, func1 (num=1) at main.c:6
warning: Source file is more recent than executable.
6          sum += num;
(gdb)
```

### 3-3. Obtain a list of breakpoints

Use the info breakpoints command to display a list of all currently set breakpoints.
```
(gdb) info breakpoint
Num     Type           Disp Enb Address            What
1       breakpoint     keep y   0x0000aaaaaaaa07e4 in func1 at main.c:6
        breakpoint already hit 1 time
(gdb)
```

### 3-4. Disable breakpoints

Use the disable command to disable the currently set breakpoint.  
The argument must be a breakpoint number to be obtained with info breakpoints.  
Disabled breakpoints will have an Enb of n. run execution will not stop at breakpoints.
```
(gdb) disable 1
(gdb) info breakpoint
Num     Type           Disp Enb Address            What
1       breakpoint     keep n   0x00000000000007e4 in func1 at main.c:6
(gdb) run
Starting program: /root/testprog
[Thread debugging using libthread_db enabled]
Using host libthread_db library "/usr/lib/libthread_db.so.1".

```

## 4. Set watchpoints

This chapter describes the watchpoints.  
A watchpoint is a marker point at which the program is interrupted when a variable is accessed.  
Watchpoints can be set on arbitrary variables, and debugging is possible after interrupting the program because of step command or print command.
   
### 4-1. Set watchpoints for variable writes

If you want to interrupt the program when writing to a specific variable, use the watch command.  
Since the variable to be specified must be in the current scope, it should be used in conjunction with breakpoints.

Set a breakpoint in the main function.
```
(gdb) break main
warning: could not convert 'main' from the host encoding (ANSI_X3.4-1968) to UTF-32.
This normally should not happen, please file a bug report.
Breakpoint 1 at 0x82c: file main.c, line 13.
(gdb) run
Starting program: /root/testprog
[Thread debugging using libthread_db enabled]
Using host libthread_db library "/usr/lib/libthread_db.so.1".

Breakpoint 1, main (argc=1, argv=0xfffffffffbc8) at main.c:13
warning: Source file is more recent than executable.
13         num = 1;
```
Set watchpoints in the num variable.
```
(gdb) watch num
Hardware watchpoint 2: num
(gdb) continue
Continuing.
```
Stops when writing num variables.
```
Hardware watchpoint 2: num

Old value = 2
New value = 1
main (argc=1, argv=0xfffffffffbc8) at main.c:15
15            if(num > 5000){
(gdb)
```

### 4-2. Set watchpoints for variable reads

If you want to interrupt the program when a specific variable is read, use the rwatch command.  
Usage notes are the same as for the watch command.

Set a breakpoint in the func1 function.
```
(gdb) break func1
warning: could not convert 'func1' from the host encoding (ANSI_X3.4-1968) to UTF-32.
This normally should not happen, please file a bug report.
Breakpoint 1 at 0x7e4: file main.c, line 6.
(gdb) run
Starting program: /root/testprog
[Thread debugging using libthread_db enabled]
Using host libthread_db library "/usr/lib/libthread_db.so.1".

Breakpoint 1, func1 (num=1) at main.c:6
warning: Source file is more recent than executable.
6          sum += num;
```
Stops when sum variable is read.
```
(gdb) rwatch sum
Hardware read watchpoint 2: sum
(gdb) continue
Continuing.

Hardware read watchpoint 2: sum

Value = 0
0x000055555555513a in func1 (num=1) at main.c:6
6         sum += num;
(gdb)
```

### 4-3. Set watchpoints for reading and writing variables

If you want to interrupt the program when either reading or writing a specific variable occurs, use the awatch command.  
Usage notes are the same as for the watch command.

Set a breakpoint in the func1 function.
```
(gdb) break func1
warning: could not convert 'func1' from the host encoding (ANSI_X3.4-1968) to UTF-32.
This normally should not happen, please file a bug report.
Breakpoint 1 at 0x7e4: file main.c, line 6.
(gdb) run
Starting program: /root/testprog
[Thread debugging using libthread_db enabled]
Using host libthread_db library "/usr/lib/libthread_db.so.1".

Breakpoint 1, func1 (num=1) at main.c:6
warning: Source file is more recent than executable.
6          sum += num;
```
Stops when reading/writing sum variables.
```
(gdb) awatch sum
Hardware access (read/write) watchpoint 2: sum
(gdb) continue
Continuing.
```
Stop at readout.
```
Hardware access (read/write) watchpoint 2: sum

Value = 0
0x000055555555513a in func1 (num=1) at main.c:6
6         sum += num;
(gdb) continue
Continuing.
```
Stop when writing.
```
Hardware access (read/write) watchpoint 2: sum

Old value = 0
New value = 1
func1 (num=1) at main.c:7
7         return sum;
(gdb)
```

### 4-4. Obtain a list of watchpoints

Use the info breakpoints command to display a list of all currently set watchpoints.
```
(gdb) info breakpoints
Num     Type           Disp Enb Address            What
1       breakpoint     keep y   0x0000aaaaaaaa07e4 in func1 at main.c:6
        breakpoint already hit 1 time
2       acc watchpoint keep y                      sum
        breakpoint already hit 2 times
(gdb)
```

### 4-5. Disable watchpoints

Use the disable command to disable the currently set watchpoints.  
The argument must be a watchpoint number to be obtained with info breakpoints.  
Disabled watchpoints will have an Enb of n. run execution will not stop at the watchpoint.
```
(gdb) disable 2
(gdb) info breakpoints
Num     Type           Disp Enb Address            What
1       breakpoint     keep y   0x0000aaaaaaaa07e4 in func1 at main.c:6
        breakpoint already hit 1 time
2       acc watchpoint keep n                      sum
        breakpoint already hit 2 times
(gdb) continue
Continuing.

Breakpoint 1, func1 (num=1) at main.c:6
6          sum += num;
(gdb) continue
Continuing.

Breakpoint 1, func1 (num=1) at main.c:6
6          sum += num;
(gdb)
```

## 5. Execute call stack

This chapter explains how to analyze stacked frames.  
The execution status of the function can be checked by analyzing the stack frame.
   
### 5-1. Obtain a backtrace of the function

Use the backtrace command to obtain a backtrace, which is information about the caller of a function.
```
(gdb) backtrace
#0  func1 (num=1) at main.c:6
#1  0x0000aaaaaaaa084c in main (argc=1, argv=0xfffffffffbc8) at main.c:18
(gdb)
```

### 5-2. Change the stack frame

To change the stack frame, use the frame command.  
Get the frame number with the backtrace command and use it as an argument.
```
(gdb) frame 1
#1  0x0000aaaaaaaa084c in main (argc=1, argv=0xfffffffffbc8) at main.c:18
18            func1(num);
(gdb)
```

### 5-3. Analyze stack frames

Three commands to check the contents of the current stack frame are described.  
The info frame command outputs detailed information such as register values for the current stack frame.
```
(gdb) info frame
Stack level 1, frame at 0xfffffffffa50:
 pc = 0xaaaaaaaa084c in main (main.c:18); saved pc = 0xfffff7e28474
 caller of frame at 0xfffffffffa20
 source language c.
 Arglist at 0xfffffffffa20, args: argc=1, argv=0xfffffffffbc8
 Locals at 0xfffffffffa20, Previous frame's sp is 0xfffffffffa50
 Saved registers:
  x29 at 0xfffffffffa20, x30 at 0xfffffffffa28
(gdb)
```
The info locals command displays a list of local variables and their values for the current stack frame.
```
(gdb) info locals
num = 1
(gdb)
```
The info args command displays a list of arguments for the current stack frame.
```
(gdb) info args
argc = 1
argv = 0xfffffffffbc8
(gdb)
```

## 6. Examples

### 6-1. Example 1 of infinite loop analysis

The source code should be the following.  
The value of num is added and the program terminates when it exceeds 5000.

```bash title="main.c"
#include <stdio.h>

int func1(int num)
{
   static int sum = 0;
   sum += num;
   return sum;
}

int main(int argc, char** argv)
{
   int num;
   num = 1;
   while(1){
      if(num > 5000){
         break;
      }
      func1(num);
   }
   return 0;
}
```
Compile the program with the -g option.  
When the program is executed, it falls into an infinite loop.
```
# ./testprog

```
Debugging with gdb.
```
# gdb testprog
...
For help, type "help".
Type "apropos word" to search for commands related to "word"...
Reading symbols from testprog...
(gdb) run
Starting program: /root/sample_6-1/testprog
[Thread debugging using libthread_db enabled]
Using host libthread_db library "/usr/lib/libthread_db.so.1".

```
The program is interrupted by Ctrl+C because it falls into an infinite loop.
```
^C
Program received signal SIGINT, Interrupt.
0x0000aaaaaaaa07ec in func1 (num=1) at main.c:6
warning: Source file is more recent than executable.
6          sum += num;
(gdb)
```
Advance the program with the next command.
```
(gdb) next
8       }
(gdb) next
main (argc=1, argv=0xfffffffffb88) at main.c:15
15          if(num > 5000){
(gdb) next
18          func1(num);
(gdb) next
15          if(num > 5000){
(gdb)
```
The same pattern is repeated, and this code does not update the value of num.  
Since the condition for exiting the loop is that num must exceed 5000, the fact that num did not change was the cause of the infinite loop.
```
      if(num > 5000){
         break;
      }
```
The func1 function adds the value of num to sum and returns it, so the expected behavior is to receive that value in the main function.
```
int func1(int num)
{
   static int sum = 0;
   sum += num;
   return sum;
}
```
```
while(1){
   if(num > 5000){
      break;
   }
   num = func1(num);
}
```

### 6-2. Example 2 of infinite loop analysis

The source code should be the following.  
This program stores 300 values calculated from a counter in an array of ints.

```bash title="main.c"
#include <stdio.h>

#define DATANUM 300

int getdata(unsigned char cnt)
{
  return (int)cnt*(cnt+cnt);
}

int main(int argc, char** argv)
{
  unsigned char cnt = 0;
  int data[DATANUM];

  for(cnt = 0;cnt < DATANUM;cnt++){
    data[cnt] = getdata(cnt);
  }

  return 0;
}
```
Compile the program with the -g option.   
When the program is executed, it falls into an infinite loop.
```
# ./testprog

```
Debugging with gdb.
```
# gdb testprog
...
For help, type "help".
Type "apropos word" to search for commands related to "word"...
Reading symbols from testprog...
(gdb) run
Starting program: /home/root/debug/testprog

```
The program is interrupted by Ctrl+C because it falls into an infinite loop.
```
^C
Program received signal SIGINT, Interrupt.
getdata (cnt=106 'j') at main3.c:6
6       {
(gdb)
```
Since the loop does not end, we confirmed that if we advance the program with the step command until cnt reaches 300,  
which is the intended end condition, cnt returns to 0 in the middle of the loop.  
```
(gdb) step
getdata (cnt=253 '\375') at main.c:7
7         return (int)cnt*(cnt+cnt);
(gdb) step
8       }
(gdb) step
main (argc=1, argv=0xfffffffffb88) at main.c:15
15        for(cnt = 0;cnt < DATANUM;cnt++){
(gdb) step
16          data[cnt] = getdata(cnt);
(gdb) step
getdata (cnt=254 '\376') at main.c:7
7         return (int)cnt*(cnt+cnt);
(gdb) step
8       }
(gdb) step
main (argc=1, argv=0xfffffffffb88) at main.c:15
15        for(cnt = 0;cnt < DATANUM;cnt++){
(gdb) step
16          data[cnt] = getdata(cnt);
(gdb) step
getdata (cnt=255 '\377') at main.c:7
7         return (int)cnt*(cnt+cnt);
(gdb) step
8       }
(gdb) step
main (argc=1, argv=0xfffffffffb88) at main.c:15
15        for(cnt = 0;cnt < DATANUM;cnt++){
(gdb) step
16          data[cnt] = getdata(cnt);
(gdb) step
getdata (cnt=0 '\000') at main.c:7
7         return (int)cnt*(cnt+cnt);
(gdb)
```
The fact that cnt returns to 0 at 255 means that cnt cannot hold more than 256, so the counter variable may not be of the correct type.  
I checked the counter variable and found that cnt is defined as unsigned char (0-255).  
This would have resulted in an infinite loop because the loop termination condition of 300 would never be reached.
```
unsigned char cnt = 0;
```
The expected behavior is achieved by setting the type of cnt to unsigned short (0-65535).

### 6-3. Segmentation Fault Analysis Example

The source code should be the following.  
Allocates memory with malloc and initializes buffers.

```bash title="main.c"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(int argc, char** argv)
{
  char *buf;
  buf = malloc(1<<31);
  memset(buf,0x00,1024);
  return 0;
}
```
Compile the program with the -g option.  
Segmentation fault occurs when the program is executed.
```
# ./testprog
Segmentation fault (core dumped)
```
Debugging with gdb.
```
# gdb testprog
...
For help, type "help".
Type "apropos word" to search for commands related to "word"...
Reading symbols from testprog...
(gdb) run
Starting program: /root/sample_6-3/testprog
[Thread debugging using libthread_db enabled]
Using host libthread_db library "/usr/lib/libthread_db.so.1".

Program received signal SIGSEGV, Segmentation fault.
0x0000fffff7e9bfe0 in ?? () from /usr/lib/libc.so.6
(gdb)
```
Check backtrace as SIGSEGV occurs.
```
(gdb) backtrace
#0  0x0000fffff7e9bfe0 in ?? () from /usr/lib/libc.so.6
#1  0x0000aaaaaaaa0888 in main (argc=1, argv=0xfffffffffb88) at main.c:9
```
Segmentation fault occurs at line 9 of the code, so the frame is switched.
```
(gdb) frame 1
#1  0x0000aaaaaaaa0888 in main (argc=1, argv=0xfffffffffb88) at main.c:9
9         memset(buf,0x00,1024);
(gdb)
```
Segmentation fault occurs in memset, so I check the buf contents and the buf address is NULL.
```
(gdb) print buf
$1 = 0x0
(gdb)
```
Once the program is finished, set a breakpoint in the main function and a watchpoint in buf.
```
(gdb) kill
Kill the program being debugged? (y or n) y
[Inferior 1 (process 359649) killed]
(gdb) break main
warning: could not convert 'main' from the host encoding (ANSI_X3.4-1968) to UTF-32.
This normally should not happen, please file a bug report.
Breakpoint 1 at 0xaaaaaaaa086c: file main.c, line 8.
(gdb) run
Starting program: /root/sample_6-3/testprog
[Thread debugging using libthread_db enabled]
Using host libthread_db library "/usr/lib/libthread_db.so.1".

Breakpoint 1, main (argc=1, argv=0xfffffffffb88) at main.c:8
8         buf = malloc(1<<31);
(gdb) awatch buf
Hardware access (read/write) watchpoint 2: buf
(gdb)
```
Checking the buf pointer change, it remains NULL even after allocating memory with malloc.
```
(gdb) continue
Continuing.

Hardware access (read/write) watchpoint 2: buf

Old value = 0x200000000 <error: Cannot access memory at address 0x200000000>
New value = 0x0
main (argc=1, argv=0xfffffffffb88) at main.c:9
9         memset(buf,0x00,1024);
(gdb) continue
Continuing.

Hardware access (read/write) watchpoint 2: buf

Value = 0x0
0x0000aaaaaaaa0884 in main (argc=1, argv=0xfffffffffb88) at main.c:9
9         memset(buf,0x00,1024);
(gdb) continue
Continuing.

Program received signal SIGSEGV, Segmentation fault.
0x0000fffff7e9bfe0 in ?? () from /usr/lib/libc.so.6
(gdb)
```
Check the malloc function to confirm that malloc is specified to return NULL if memory cannot be allocated.
```
buf = malloc(1<<31);
```
The memory size being allocated by malloc was 4 GB, and NULL was returned because the huge size was not allocated.  
Since the size set in memset is 1024 bytes, the problem can be solved by either setting the size to be acquired by malloc  
to 1024 as well or checking the return value of malloc, and if it is NULL, do not access it, etc.

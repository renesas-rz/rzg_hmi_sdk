---
title: Overview
---

# Overview

![](images/hmi-sdk.svg){ align=right width=320 }

The HMI SDK provides a [Yocto](https://www.yoctoproject.org/){: target="_blank" }-based Linux environment with development tools, system libraries, graphics and multimedia support, and HMI frameworks such as HTML5, LVGL, or Flutter, making it easy to create and run HMI applications.

The HMI SDK is specifically designed for the supported RZ/G EVKs and includes fixed Linux components. The source is also provided for further development and customization.
<br>

For an easy setup and quick access to the out-of-the-box demo applications, please refer to [Getting Started](../getting_started/index.md). For a customized Linux environment—such as modifying the memory map or adding support for your own board, please refer to [Building the HMI SDK with Yocto](../building_the_hmi_sdk_with_yocto/index.md).

!!! warning "Notice"
    If you are using the **RZ/G3L EVK**, please refer to the [Overview](https://renesas-rz.github.io/rzg_hmi_sdk/v3.5.0.1/overview/) page for HMI SDK v3.5.0.1.

{% include "./_components/supported_boards.md" %}

{% include "./_components/sdk_components.md" %}

{% include "./_components/specification.md" %}

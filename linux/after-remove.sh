#!/bin/bash
# При оновленні команда лишається, при видаленні зникає
if [ "$1" != upgrade ]; then rm -f /usr/bin/arena-game; fi

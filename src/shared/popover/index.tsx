// import React, { FC, useEffect, useRef, useState } from 'react'
// import { DynamicPopoverProps } from '../../types'

// const DynamicPopover: FC<DynamicPopoverProps> = ({
//   trigger,
//   children,
//   title,
//   placement = 'bottom',
//   className = '',
//   popoverClassName = '',
//   hideArrow = false,
//   delay = { show: 0, hide: 0 },
//   triggerType = 'click',
//   isOpen: controlledOpen,
//   toggle: controlledToggle,
//   onToggle,
//   ...props
// }) => {
//   const [isOpen, setIsOpen] = useState<boolean>(false)
//   const [position, setPosition] = useState<{ top: number; left: number }>({ top: 0, left: 0 })
//   const triggerRef = useRef<any>(null)
//   const popoverRef = useRef<HTMLDivElement>(null)
//   const timeoutRef = useRef<NodeJS.Timeout | null>(null)

//   const popoverOpen = controlledOpen !== undefined ? controlledOpen : isOpen

//   const togglePopover = (): void => {
//     const newState = !popoverOpen
//     if (controlledToggle) {
//       controlledToggle()
//     } else {
//       setIsOpen(newState)
//     }
//     onToggle && onToggle(newState)
//   }

//   const calculatePosition = (): void => {
//     if (!triggerRef.current) return

//     const triggerRect = triggerRef.current.getBoundingClientRect()
//     const scrollTop = window.pageYOffset || document.documentElement.scrollTop
//     const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft

//     let top = 30
//     let left = 0
//     const offset = 10 // Consistent offset

//     switch (placement) {
//       case 'top':
//         top = triggerRect.top + scrollTop - offset
//         left = triggerRect.left + scrollLeft + triggerRect.width / 2
//         break
//       case 'bottom':
//         top = triggerRect.bottom + scrollTop + offset
//         left = triggerRect.left + scrollLeft + triggerRect.width / 2
//         break
//       case 'left':
//         top = triggerRect.top + scrollTop + triggerRect.height / 2
//         left = triggerRect.left + scrollLeft - offset
//         break
//       case 'right':
//         top = triggerRect.top + scrollTop + triggerRect.height / 2
//         left = triggerRect.right + scrollLeft + offset
//         break
//       default:
//         top = triggerRect.bottom + scrollTop + offset
//         left = triggerRect.left + scrollLeft + triggerRect.width / 2
//     }

//     setPosition({ top, left })
//   }

//   // Update position when popover opens
//   useEffect(() => {
//     if (popoverOpen) {
//       // Small delay to ensure DOM is ready
//       const positionTimeout = setTimeout(() => {
//         calculatePosition()
//       }, 10)

//       const handleResize = () => calculatePosition()
//       const handleScroll = () => calculatePosition()

//       window.addEventListener('resize', handleResize)
//       window.addEventListener('scroll', handleScroll)

//       return () => {
//         clearTimeout(positionTimeout)
//         window.removeEventListener('resize', handleResize)
//         window.removeEventListener('scroll', handleScroll)
//       }
//     }
//   }, [popoverOpen, placement])

//   // Close popover when clicking outside
//   useEffect(() => {
//     const handleClickOutside = (event: MouseEvent): void => {
//       if (
//         triggerRef.current &&
//         popoverRef.current &&
//         !triggerRef.current.contains(event.target as Node) &&
//         !popoverRef.current.contains(event.target as Node) &&
//         popoverOpen
//       ) {
//         togglePopover()
//       }
//     }

//     if (triggerType === 'click' && popoverOpen) {
//       document.addEventListener('mousedown', handleClickOutside)
//       return () => document.removeEventListener('mousedown', handleClickOutside)
//     }
//   }, [popoverOpen, triggerType])

//   // Clear timeouts on unmount
//   useEffect(() => {
//     return () => {
//       if (timeoutRef.current) {
//         clearTimeout(timeoutRef.current)
//       }
//     }
//   }, [])

//   const handleTriggerClick = (): void => {
//     if (triggerType === 'click') {
//       if (timeoutRef.current) {
//         clearTimeout(timeoutRef.current)
//       }

//       if (delay.show > 0 && !popoverOpen) {
//         timeoutRef.current = setTimeout(togglePopover, delay.show)
//       } else {
//         togglePopover()
//       }
//     }
//   }

//   const handleTriggerMouseEnter = (): void => {
//     if (triggerType === 'hover') {
//       if (timeoutRef.current) {
//         clearTimeout(timeoutRef.current)
//       }

//       if (delay.show > 0) {
//         timeoutRef.current = setTimeout(() => setIsOpen(true), delay.show)
//       } else {
//         setIsOpen(true)
//       }
//     }
//   }

//   const handleTriggerMouseLeave = (): void => {
//     if (triggerType === 'hover') {
//       if (timeoutRef.current) {
//         clearTimeout(timeoutRef.current)
//       }

//       if (delay.hide > 0) {
//         timeoutRef.current = setTimeout(() => setIsOpen(false), delay.hide)
//       } else {
//         setIsOpen(false)
//       }
//     }
//   }

//   // Prevent popover from closing when hovering over it (for hover trigger)
//   const handlePopoverMouseEnter = (): void => {
//     if (triggerType === 'hover' && timeoutRef.current) {
//       clearTimeout(timeoutRef.current)
//     }
//   }

//   const handlePopoverMouseLeave = (): void => {
//     if (triggerType === 'hover') {
//       if (delay.hide > 0) {
//         timeoutRef.current = setTimeout(() => setIsOpen(false), delay.hide)
//       } else {
//         setIsOpen(false)
//       }
//     }
//   }

//   const getPopoverPositionClass = (): string => {
//     return `popover-transform-${placement}`
//   }

//   const getArrowClass = (): string => {
//     return `popover-arrow popover-arrow-${placement}`
//   }

//   // If no trigger is provided, return null
//   if (!trigger) {
//     console.warn('DynamicPopover: No trigger provided. Popover will not be rendered.')
//     return null
//   }

//   // Clone the trigger element and add our event handlers
//   const triggerElement = React.cloneElement(trigger as any, {
//     ref: triggerRef,
//     onClick: (e: React.MouseEvent) => {
//       // Call original onClick first if it exists
//       if ((trigger as any).props?.onClick) {
//         ;(trigger as any).props.onClick(e)
//       }
//       handleTriggerClick()
//     },
//     onMouseEnter: (e: React.MouseEvent) => {
//       // Call original onMouseEnter first if it exists
//       if ((trigger as any).props?.onMouseEnter) {
//         ;(trigger as any).props.onMouseEnter(e)
//       }
//       handleTriggerMouseEnter()
//     },
//     onMouseLeave: (e: React.MouseEvent) => {
//       // Call original onMouseLeave first if it exists
//       if ((trigger as any).props?.onMouseLeave) {
//         ;(trigger as any).props.onMouseLeave(e)
//       }
//       handleTriggerMouseLeave()
//     },
//     className: `${(trigger as any).props?.className || ''} ${className} ${
//       triggerType === 'click' ? 'popover-trigger-clickable' : 'popover-trigger-hoverable'
//     }`.trim(),
//   })

//   const popoverVisibilityClass = position.top === 0 && position.left === 0 ? 'popover-hidden' : 'popover-visible'

//   return (
//     <>
//       {triggerElement}

//       {/* Custom Popover */}
//       {popoverOpen && (
//         <div
//           ref={popoverRef}
//           className={`popover-container ${getPopoverPositionClass()} ${popoverVisibilityClass} ${popoverClassName}`}
//           style={{
//             top: `${position.top}px`,
//             left: `${position.left}px`,
//             ...props.style,
//           }}
//           onMouseEnter={handlePopoverMouseEnter}
//           onMouseLeave={handlePopoverMouseLeave}
//           {...props}
//         >
//           {!hideArrow && <div className={getArrowClass()} />}
//           {title && <div className="popover-title">{title}</div>}
//           <div className="popover-content">
//             {typeof children === 'function' ? children({ closePopover: () => togglePopover() }) : children}
//           </div>
//         </div>
//       )}
//     </>
//   )
// }

// export default DynamicPopover
import {
  arrow,
  autoUpdate,
  computePosition,
  flip,
  hide,
  offset,
  shift
} from '@floating-ui/dom';
import React, { FC, useEffect, useRef, useState } from 'react';
import { DynamicPopoverProps } from '../../types';

const DynamicPopover: FC<DynamicPopoverProps> = ({
  trigger,
  children,
  title,
  placement = 'bottom',
  className = '',
  popoverClassName = '',
  hideArrow = false,
  delay = { show: 0, hide: 0 },
  triggerType = 'click',
  isOpen: controlledOpen,
  toggle: controlledToggle,
  onToggle,
  closeOnScroll = true, // New prop to control scroll behavior
  ...props
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const triggerRef = useRef<HTMLElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const arrowRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const cleanupRef = useRef<(() => void) | undefined>(undefined);
  const popoverOpen = controlledOpen !== undefined ? controlledOpen : isOpen;

  const togglePopover = (open?: boolean): void => {
    const newState = open !== undefined ? open : !popoverOpen;
    if (controlledToggle) {
      controlledToggle();
    } else {
      setIsOpen(newState);
    }
    onToggle && onToggle(newState);
  };

  const getMiddleware = () => {
  const middleware = [
    offset(8), // Consistent 8px offset
    shift({ padding: 8 }), // Prevent overflow
    hide({ strategy: 'referenceHidden' }) // Hide when reference is out of view
  ];

  if (!hideArrow) {
    middleware.push(arrow({ element: arrowRef.current!, padding: 5 }));
  }

  // Only add flip if we want auto-positioning
  middleware.push(
    flip({
      fallbackPlacements: ['bottom', 'top', 'right', 'left'],
      padding: 8
    })
  );

  return middleware;
};
  // Floating UI positioning logic
  // const positionPopover = () => {
  //   if (!triggerRef.current || !popoverRef.current) return;

  //   const middleware = [
  //     offset(10),
  //     flip({
  //       fallbackPlacements: ['top', 'right', 'bottom', 'left'],
  //       padding: 10
  //     }),
  //     shift({ padding: 10 }),
  //     inline()
  //   ];

  //   if (!hideArrow) {
  //     middleware.push(arrow({ element: arrowRef.current!, padding: 5 }));
  //   }

  //   middleware.push(
  //     hide({
  //       strategy: 'referenceHidden'
  //     })
  //   );

  //   computePosition(triggerRef.current, popoverRef.current, {
  //     placement,
  //     middleware,
  //     strategy: 'fixed'
  //   }).then(({ x, y, middlewareData, placement: computedPlacement }) => {
  //     if (!popoverRef.current) return;

  //     Object.assign(popoverRef.current.style, {
  //       left: `${x}px`,
  //       top: `${y}px`,
  //       visibility: middlewareData.hide?.referenceHidden ? 'hidden' : 'visible'
  //     });

  //     // Arrow positioning
  //     if (!hideArrow && arrowRef.current && middlewareData.arrow) {
  //       const staticSide = {
  //         top: 'bottom',
  //         right: 'left',
  //         bottom: 'top',
  //         left: 'right'
  //       }[computedPlacement.split('-')[0]] as string;

  //       Object.assign(arrowRef.current.style, {
  //         left: middlewareData.arrow.x != null ? `${middlewareData.arrow.x}px` : '',
  //         top: middlewareData.arrow.y != null ? `${middlewareData.arrow.y}px` : '',
  //         [staticSide]: '-4px'
  //       });
  //     }
  //   });
  // };
const positionPopover = () => {
  if (!triggerRef.current || !popoverRef.current) return;

  computePosition(triggerRef.current, popoverRef.current, {
    placement, // Use the prop directly
    middleware: getMiddleware(),
    strategy: 'fixed'
  }).then(({ x, y, middlewareData, placement: computedPlacement }) => {
    if (!popoverRef.current) return;

    Object.assign(popoverRef.current.style, {
      left: `${x}px`,
      top: `${y}px`,
      visibility: middlewareData.hide?.referenceHidden ? 'hidden' : 'visible'
    });

    // Arrow positioning
    if (!hideArrow && arrowRef.current && middlewareData.arrow) {
      const staticSide = {
        top: 'bottom',
        right: 'left',
        bottom: 'top',
        left: 'right'
      }[computedPlacement.split('-')[0]] as string;

      Object.assign(arrowRef.current.style, {
        left: middlewareData.arrow.x != null ? `${middlewareData.arrow.x}px` : '',
        top: middlewareData.arrow.y != null ? `${middlewareData.arrow.y}px` : '',
        [staticSide]: '-4px',
        transform: 'rotate(45deg)'
      });
    }
  });
};

  // Auto-update position when open
  useEffect(() => {
    if (popoverOpen && triggerRef.current && popoverRef.current) {
      cleanupRef.current = autoUpdate(
        triggerRef.current,
        popoverRef.current,
        positionPopover
      );
    }

    return () => {
      if (cleanupRef.current) {
        cleanupRef.current();
      }
    };
  }, [popoverOpen, placement]);

  // Close on scroll behavior
  useEffect(() => {
    if (!closeOnScroll || !popoverOpen) return;

    const handleScroll = () => {
      togglePopover(false);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [closeOnScroll, popoverOpen]);

  // Close popover when clicking outside (for click trigger)
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent): void => {
      if (
        triggerRef.current &&
        popoverRef.current &&
        !triggerRef.current.contains(event.target as Node) &&
        !popoverRef.current.contains(event.target as Node) &&
        popoverOpen
      ) {
        togglePopover(false);
      }
    };

    if (triggerType === 'click' && popoverOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [popoverOpen, triggerType]);

  // Clear timeouts on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleTriggerClick = (): void => {
    if (triggerType === 'click') {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      if (delay.show > 0 && !popoverOpen) {
        timeoutRef.current = setTimeout(() => togglePopover(true), delay.show);
      } else {
        togglePopover();
      }
    }
  };

  const handleTriggerMouseEnter = (): void => {
    if (triggerType === 'hover') {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      if (delay.show > 0) {
        timeoutRef.current = setTimeout(() => togglePopover(true), delay.show);
      } else {
        togglePopover(true);
      }
    }
  };

  const handleTriggerMouseLeave = (): void => {
    if (triggerType === 'hover') {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      if (delay.hide > 0) {
        timeoutRef.current = setTimeout(() => togglePopover(false), delay.hide);
      } else {
        togglePopover(false);
      }
    }
  };

  // Prevent popover from closing when hovering over it (for hover trigger)
  const handlePopoverMouseEnter = (): void => {
    if (triggerType === 'hover' && timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
  };

  const handlePopoverMouseLeave = (): void => {
    if (triggerType === 'hover') {
      if (delay.hide > 0) {
        timeoutRef.current = setTimeout(() => togglePopover(false), delay.hide);
      } else {
        togglePopover(false);
      }
    }
  };

  if (!trigger) {
    console.warn('DynamicPopover: No trigger provided. Popover will not be rendered.');
    return null;
  }

  // Clone the trigger element and add our event handlers
  const triggerElement = React.cloneElement(trigger as any, {
    ref: (node: HTMLElement) => {
      triggerRef.current = node;
      if (typeof (trigger as any).ref === 'function') {
        (trigger as any).ref(node);
      } else if ((trigger as any).ref) {
        (trigger as any).ref.current = node;
      }
    },
    onClick: (e: React.MouseEvent) => {
      if ((trigger as any).props?.onClick) {
        (trigger as any).props.onClick(e);
      }
      handleTriggerClick();
    },
    onMouseEnter: (e: React.MouseEvent) => {
      if ((trigger as any).props?.onMouseEnter) {
        (trigger as any).props.onMouseEnter(e);
      }
      handleTriggerMouseEnter();
    },
    onMouseLeave: (e: React.MouseEvent) => {
      if ((trigger as any).props?.onMouseLeave) {
        (trigger as any).props.onMouseLeave(e);
      }
      handleTriggerMouseLeave();
    },
    className: `${(trigger as any).props?.className || ''} ${className} ${
      triggerType === 'click' ? 'popover-trigger-clickable' : 'popover-trigger-hoverable'
    }`.trim(),
  });

  return (
    <>
      {triggerElement}

      {/* Floating Popover */}
      {popoverOpen && (
        <div
          ref={(node) => {
            popoverRef.current = node;
          }}
          className={`popover-container ${popoverClassName}`}
          style={{
            position: 'fixed',
            zIndex: 9999,
            visibility: 'hidden', // Initially hidden until positioned
            ...props.style
          }}
          onMouseEnter={handlePopoverMouseEnter}
          onMouseLeave={handlePopoverMouseLeave}
          {...props}
        >
          {!hideArrow && <div ref={arrowRef} className="popover-arrow" />}
          {title && <div className="popover-title">{title}</div>}
          <div className="popover-content">
            {typeof children === 'function' ? children({ closePopover: () => togglePopover(false) }) : children}
          </div>
        </div>
      )}
    </>
  );
};

export default DynamicPopover;
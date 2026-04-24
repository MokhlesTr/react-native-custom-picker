import React, { useState, useRef, useEffect } from "react";
import {
  Animated,
  FlatList,
  Modal,
  Pressable,
  View,
  DimensionValue,
  StyleProp,
  ViewStyle,
  NativeSyntheticEvent,
  NativeScrollEvent,
  I18nManager,
} from "react-native";

import { useTheme, ThemeProvider } from "styled-components/native";
import { lightTheme, darkTheme } from "../../Theme";

import { hp, wp } from "src/Helpers/ResponsivePercentage";
import { ArrowBottomIcon, FilterIcon } from "assets/svgs/main";
import Svg, { Path } from "react-native-svg";
import { useTranslation } from "src/Hooks/useTranslation";
import styled from "styled-components/native";

const ITEM_HEIGHT = 45;

type Props = {
  value: string | number | undefined;
  items: Array<{ label: string; value: string | number }>;
  onValueChange: (value: string) => void | ((value: number) => void);
  width?: DimensionValue;
  style?: StyleProp<ViewStyle>;
  marginVertical?: number | string;
  placeholder?: {
    label: string;
    value: string | number;
  };
  filterIcon?: boolean;
  borderRadius?: number;
  borderColor?: string;
  background?: string;
  darkMode?: boolean;
  fontFamily?: string;
};
export default function Picker({
  placeholder,
  marginVertical,
  style,
  width,
  onValueChange,
  value,
  items,
  filterIcon = false,
  borderRadius,
  borderColor,
  background,
  darkMode,
  fontFamily,
}: Props) {
  const globalTheme = useTheme();

  const activeTheme =
    darkMode === true
      ? darkTheme
      : darkMode === false
        ? lightTheme
        : globalTheme;

  const { translate, language } = useTranslation();
  const isRTL = language === "ar";
  const [modalVisible, setModalVisible] = useState(false);
  const scrollY = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(hp("50%"))).current;
  const flatListRef = useRef<FlatList>(null);

  const selectedLabel =
    items.find(item => item.value === value)?.label ?? placeholder?.label;

  const fullItems = placeholder
    ? [{ label: placeholder.label, value: placeholder.value }, ...items]
    : items;

  const initialIndex = fullItems.findIndex(i => i.value === value);

  useEffect(() => {
    if (modalVisible) {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();

      if (initialIndex !== -1) {
        setTimeout(() => {
          flatListRef.current?.scrollToIndex({
            index: initialIndex,
            animated: false,
          });
        }, 100);
      }
    } else {
      slideAnim.setValue(hp("50%"));
    }
  }, [modalVisible, initialIndex]);

  const onMomentumScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(e.nativeEvent.contentOffset.y / ITEM_HEIGHT);
    const item = fullItems[index];
    if (item) {
      onValueChange(item.value as string);
    }
  };

  const renderWheelItem = ({ item, index }: { item: any; index: number }) => {
    const inputRange = [
      (index - 2) * ITEM_HEIGHT,
      (index - 1) * ITEM_HEIGHT,
      index * ITEM_HEIGHT,
      (index + 1) * ITEM_HEIGHT,
      (index + 2) * ITEM_HEIGHT,
    ];

    const rotateX = scrollY.interpolate({
      inputRange,
      outputRange: ["45deg", "25deg", "0deg", "-25deg", "-45deg"],
      extrapolate: "clamp",
    });

    const opacity = scrollY.interpolate({
      inputRange,
      outputRange: [0.1, 0.4, 1, 0.4, 0.1],
      extrapolate: "clamp",
    });

    const scale = scrollY.interpolate({
      inputRange,
      outputRange: [0.7, 0.9, 1.15, 0.9, 0.7],
      extrapolate: "clamp",
    });

    return (
      <Pressable
        onPress={() => {
          flatListRef.current?.scrollToIndex({
            index,
            animated: true,
            viewOffset: 0,
          });
          onValueChange(item.value as string);
        }}
      >
        <Animated.View
          style={{
            height: ITEM_HEIGHT,
            justifyContent: "center",
            alignItems: "center",
            opacity,
            transform: [{ perspective: 1000 }, { rotateX }, { scale }],
          }}
        >
          <WheelText>{item.label}</WheelText>
        </Animated.View>
      </Pressable>
    );
  };

  const iconElement = filterIcon ? (
    <View
      style={{
        justifyContent: "center",
        alignItems: "center",
        marginStart: wp("1%", { showPixel: false }),
      }}
    >
      <FilterIcon color={activeTheme.palette.dark} />
    </View>
  ) : (
    <View
      style={{
        justifyContent: "center",
        alignItems: "center",
        marginStart: wp("1%", { showPixel: false }),
      }}
    >
      <ArrowBottomIcon color={activeTheme.palette.dark} />
    </View>
  );

  return (
    <ThemeProvider theme={activeTheme}>
      <View
        style={{
          zIndex: 10,
          width: (width
            ? width
            : wp("90%", { showPixel: false })) as DimensionValue,
          ...(width !== "auto" ? { alignSelf: "center" as const } : {}),
          ...(marginVertical
            ? { marginVertical: marginVertical as DimensionValue }
            : {}),
        }}
      >
        <Pressable
          onPress={() => setModalVisible(true)}
          style={[
            {
              flexDirection: isRTL ? "row-reverse" : "row",
              alignItems: "center",
              justifyContent: "space-between",
              borderWidth: borderColor === "transparent" ? 0 : 1,
              borderRadius: borderRadius ? borderRadius : undefined,
              borderColor: borderColor ?? "grey",
              backgroundColor: background ?? "transparent",
              paddingVertical: hp("1.4%", { showPixel: false }),
              paddingHorizontal: 15,
            },
            style,
          ]}
        >
          <InputText
            hasValue={!!value}
            autoWidth={width === "auto"}
            fontFamily={fontFamily}
            isRTL={isRTL}
          >
            {selectedLabel ?? ""}
          </InputText>
          {iconElement}
        </Pressable>

        <Modal visible={modalVisible} transparent animationType="fade">
          <ModalWrapper>
            <Overlay onPress={() => setModalVisible(false)} />
            <ModalContainer style={{ transform: [{ translateY: slideAnim }] }}>
              <ModalHeader isRTL={isRTL}>
                <HeaderTitle fontFamily={fontFamily}>
                  {placeholder?.label ?? ""}
                </HeaderTitle>
                <DoneButtonHeader onPress={() => setModalVisible(false)}>
                  <DoneTextHeader fontFamily={fontFamily}>
                    {translate("Done")}
                  </DoneTextHeader>
                </DoneButtonHeader>
              </ModalHeader>

              <WheelContainer>
                <SelectionIndicator />
                <Animated.FlatList
                  ref={flatListRef}
                  data={fullItems}
                  keyExtractor={(item, index) => `${item.value}-${index}`}
                  showsVerticalScrollIndicator={false}
                  snapToInterval={ITEM_HEIGHT}
                  snapToAlignment="center"
                  decelerationRate="fast"
                  disableIntervalMomentum={true}
                  scrollEventThrottle={1}
                  onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                    { useNativeDriver: true },
                  )}
                  onMomentumScrollEnd={onMomentumScrollEnd}
                  getItemLayout={(_, index) => ({
                    length: ITEM_HEIGHT,
                    offset: ITEM_HEIGHT * index,
                    index,
                  })}
                  contentContainerStyle={{
                    paddingVertical: ITEM_HEIGHT * 2,
                  }}
                  renderItem={({ item, index }) => (
                    <Pressable
                      onPress={() => {
                        flatListRef.current?.scrollToIndex({
                          index,
                          animated: true,
                          viewOffset: 0,
                        });
                        onValueChange(item.value as string);
                      }}
                    >
                      <Animated.View
                        style={{
                          height: ITEM_HEIGHT,
                          justifyContent: "center",
                          alignItems: "center",
                          opacity: scrollY.interpolate({
                            inputRange: [
                              (index - 2) * ITEM_HEIGHT,
                              (index - 1) * ITEM_HEIGHT,
                              index * ITEM_HEIGHT,
                              (index + 1) * ITEM_HEIGHT,
                              (index + 2) * ITEM_HEIGHT,
                            ],
                            outputRange: [0.1, 0.4, 1, 0.4, 0.1],
                            extrapolate: "clamp",
                          }),
                          transform: [
                            { perspective: 1000 },
                            {
                              rotateX: scrollY.interpolate({
                                inputRange: [
                                  (index - 2) * ITEM_HEIGHT,
                                  (index - 1) * ITEM_HEIGHT,
                                  index * ITEM_HEIGHT,
                                  (index + 1) * ITEM_HEIGHT,
                                  (index + 2) * ITEM_HEIGHT,
                                ],
                                outputRange: [
                                  "45deg",
                                  "25deg",
                                  "0deg",
                                  "-25deg",
                                  "-45deg",
                                ],
                                extrapolate: "clamp",
                              }),
                            },
                            {
                              scale: scrollY.interpolate({
                                inputRange: [
                                  (index - 2) * ITEM_HEIGHT,
                                  (index - 1) * ITEM_HEIGHT,
                                  index * ITEM_HEIGHT,
                                  (index + 1) * ITEM_HEIGHT,
                                  (index + 2) * ITEM_HEIGHT,
                                ],
                                outputRange: [0.7, 0.9, 1.15, 0.9, 0.7],
                                extrapolate: "clamp",
                              }),
                            },
                          ],
                        }}
                      >
                        <WheelText fontFamily={fontFamily}>
                          {item.label}
                        </WheelText>
                      </Animated.View>
                    </Pressable>
                  )}
                />
              </WheelContainer>
            </ModalContainer>
          </ModalWrapper>
        </Modal>
      </View>
    </ThemeProvider>
  );
}

const InputText = styled.Text<{
  hasValue: boolean;
  autoWidth?: boolean;
  fontFamily?: string;
  isRTL?: boolean;
}>`
  font-size: ${hp("1.8%")}px;
  font-family: ${({ theme, fontFamily }) => fontFamily || theme.fonts.regular};
  color: ${({ theme, hasValue }) =>
    hasValue ? theme.palette.dark : theme.palette.dark + "80"};
  ${({ autoWidth }) => (autoWidth ? "" : "flex: 1")};
  text-align: ${({ isRTL }) => (isRTL ? "right" : "left")};
  padding-horizontal: ${wp("2.5%")}px;
`;

const ModalWrapper = styled.View`
  flex: 1;
  justify-content: flex-end;
`;

const Overlay = styled.Pressable`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
`;

const ModalContainer = styled(Animated.View)`
  background-color: ${({ theme }) => theme.palette.background};
  border-top-left-radius: 20px;
  border-top-right-radius: 20px;
  max-height: ${hp("50%")}px;
  padding-bottom: ${hp("4%")}px;
`;

const ModalHeader = styled.View<{ isRTL?: boolean }>`
  flex-direction: ${({ isRTL }) => (isRTL ? "row-reverse" : "row")};
  align-items: center;
  justify-content: space-between;
  padding-horizontal: ${wp("4%")}px;
  height: ${hp("6%")}px;
  border-bottom-width: 0.5px;
  border-bottom-color: ${({ theme }) => theme.palette.inputBorder};
  background-color: ${({ theme }) => theme.palette.headerBackground};
  border-top-left-radius: 20px;
  border-top-right-radius: 20px;
`;

const HeaderTitle = styled.Text<{ fontFamily?: string }>`
  font-size: ${hp("1.8%")}px;
  font-family: ${({ theme, fontFamily }) => fontFamily || theme.fonts.medium};
  color: ${({ theme }) => theme.palette.dark};
  flex: 1;
  text-align: center;
`;

const DoneButtonHeader = styled.Pressable<{ isRTL?: boolean }>`
  padding-vertical: ${hp("1%")}px;
  padding-horizontal: ${wp("2.5%")}px;
  ${({ isRTL }) =>
    isRTL
      ? `position: absolute; right: ${wp("2.5%")}`
      : `position: absolute; left: ${wp("2.5%")}`};
`;

const DoneTextHeader = styled.Text<{ fontFamily?: string }>`
  font-size: ${hp("1.9%")}px;
  font-family: ${({ theme, fontFamily }) => fontFamily || theme.fonts.medium};
  color: ${({ theme }) => theme.palette.secondary};
`;

const OptionItem = styled.Pressable<{ isSelected: boolean }>`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding: ${hp("2%")}px ${wp("3%")}px;
  margin-horizontal: ${wp("1%")}px;
  border-radius: 12px;
  background-color: ${({ theme, isSelected }) =>
    isSelected ? theme.palette.tercerary : "transparent"};
  margin-bottom: 6px;
`;

const WheelText = styled.Text<{ fontFamily?: string }>`
  font-size: ${hp("2.2%")}px;
  font-family: ${({ theme, fontFamily }) => fontFamily || theme.fonts.medium};
  color: ${({ theme }) => theme.palette.dark};
`;
const WheelContainer = styled.View`
  height: ${ITEM_HEIGHT * 5}px;
  width: 100%;
  overflow: hidden;
`;

const SelectionIndicator = styled.View`
  position: absolute;
  top: ${ITEM_HEIGHT * 2}px;
  height: ${ITEM_HEIGHT}px;
  width: 100%;
  border-top-width: 1px;
  border-bottom-width: 1px;
  border-color: ${({ theme }) => theme.palette.inputBorder};
`;

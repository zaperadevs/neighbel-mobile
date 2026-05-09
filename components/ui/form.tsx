import * as React from 'react';
import { Controller, type ControllerProps, type FieldPath, type FieldValues, FormProvider, useFormContext } from 'react-hook-form';
import { StyleSheet, Text, View, type ViewProps } from 'react-native';

import { Label } from '@/components/ui/label';

const Form = FormProvider;

type FormFieldContextValue<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = {
  name: TName;
};

const FormFieldContext = React.createContext<FormFieldContextValue>({} as FormFieldContextValue);

const FormField = <
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>(
  props: ControllerProps<TFieldValues, TName>,
) => {
  return (
    <FormFieldContext.Provider value={{ name: props.name }}>
      <Controller {...props} />
    </FormFieldContext.Provider>
  );
};

const useFormField = () => {
  const fieldContext = React.useContext(FormFieldContext);
  const itemContext = React.useContext(FormItemContext);
  const { getFieldState, formState } = useFormContext();

  const fieldState = getFieldState(fieldContext.name, formState);

  if (!fieldContext) {
    throw new Error('useFormField should be used within <FormField>');
  }

  const { id } = itemContext;

  return {
    id,
    name: fieldContext.name,
    formItemId: `${id}-form-item`,
    formDescriptionId: `${id}-form-item-description`,
    formMessageId: `${id}-form-item-message`,
    ...fieldState,
  };
};

type FormItemContextValue = {
  id: string;
};

const FormItemContext = React.createContext<FormItemContextValue>({} as FormItemContextValue);

const FormItem = React.forwardRef<View, ViewProps>(({ style, ...props }, ref) => {
  const id = React.useId().replace(/:/g, '_');

  return (
    <FormItemContext.Provider value={{ id }}>
      <View ref={ref} style={[styles.item, style]} {...props} />
    </FormItemContext.Provider>
  );
});
FormItem.displayName = 'FormItem';

const FormLabel = ({ style, ...props }: React.ComponentProps<typeof Label>) => {
  const { error, formItemId } = useFormField();

  return <Label style={[error && { color: '#D33F3F' }, style]} nativeID={formItemId} {...props} />;
};
FormLabel.displayName = 'FormLabel';

const FormControl = React.forwardRef<View, ViewProps>(({ children, ...props }, ref) => {
  const { error, formItemId } = useFormField();

  return (
    <View ref={ref} {...props}>
      {React.isValidElement(children)
        ? React.cloneElement(children as React.ReactElement<{ nativeID?: string }>, {
            nativeID: formItemId,
            accessibilityInvalid: !!error,
          } as never)
        : children}
    </View>
  );
});
FormControl.displayName = 'FormControl';

const FormDescription = React.forwardRef<Text, React.ComponentProps<typeof Text>>(({ style, ...props }, ref) => {
  const { formDescriptionId } = useFormField();

  return <Text ref={ref} nativeID={formDescriptionId} style={[styles.desc, style]} {...props} />;
});
FormDescription.displayName = 'FormDescription';

const FormMessage = React.forwardRef<Text, React.ComponentProps<typeof Text>>(({ style, children, ...props }, ref) => {
  const { error, formMessageId } = useFormField();
  const body = error ? String(error?.message ?? '') : children;

  if (!body) {
    return null;
  }

  return (
    <Text ref={ref} nativeID={formMessageId} style={[styles.message, style]} {...props}>
      {body}
    </Text>
  );
});
FormMessage.displayName = 'FormMessage';

const styles = StyleSheet.create({
  item: {
    gap: 8,
    marginBottom: 8,
  },
  desc: {
    fontSize: 14,
    opacity: 0.75,
  },
  message: {
    fontSize: 14,
    fontWeight: '500',
    color: '#D33F3F',
  },
});

export { useFormField, Form, FormItem, FormLabel, FormControl, FormDescription, FormMessage, FormField };

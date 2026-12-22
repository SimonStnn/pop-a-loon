import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, CheckIcon, Trash2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { User } from '@/const';
import log from '@/managers/log';
import storage from '@/managers/storage';
import remote from '@/remote';

const formSchema = z.object({
  username: z
    .string({
      // In Zod 4 a schema-level message also replaces the messages of its
      // checks, so only use it when the value is missing.
      error: (issue) =>
        issue.input === undefined ? 'Username is required' : undefined,
    })
    .min(4, 'Username must be at least 4 characters')
    .max(20, 'Username can be at most 20 characters')
    .refine((value) => /^[a-zA-Z0-9_]+$/.test(value), {
      message: 'Username can only contain letters, numbers, and underscores',
    }),
});

export default () => {
  const [user, setUser] = useState<User | null>(null);
  const [removeOpen, setRemoveOpen] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [removeError, setRemoveError] = useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: '',
    },
  });

  useEffect(() => {
    const loadUser = async () => {
      const storedUser = await storage.sync.get('user');
      setUser(storedUser);
      form.setValue('username', storedUser.username || '');
    };

    loadUser();
  }, []);

  const onSubmit = async ({ username }: z.infer<typeof formSchema>) => {
    if (username === user?.username) return;
    try {
      const newUser = await remote.putUser({ username });
      setUser(newUser);
      await storage.sync.set('user', newUser);
    } catch (e) {
      log.error('Could not save the username', e);
      // The backend refuses some names, such as ones with bad words, and
      // says why in its message.
      const { serverMessage } = (e ?? {}) as { serverMessage?: string };
      form.setError('username', {
        message:
          serverMessage ||
          'Could not save your username. Please try again later.',
      });
    }
  };

  const openRemove = () => {
    setRemoveError(null);
    setRemoveOpen(true);
  };

  // Saving an empty field asks to remove the username instead of showing a
  // length error, since that is what clearing the field means.
  const onFormSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    if (form.getValues('username').trim() === '') {
      event.preventDefault();
      // The dialog explains what an empty field means; a length error does not.
      form.clearErrors('username');
      if (user?.username) openRemove();
      return;
    }
    return form.handleSubmit(onSubmit)(event);
  };

  // Cancelling puts the current username back in a field that was cleared.
  const onRemoveOpenChange = (open: boolean) => {
    setRemoveOpen(open);
    if (!open && user?.username && form.getValues('username').trim() === '') {
      form.setValue('username', user.username);
      form.clearErrors('username');
    }
  };

  // An empty username removes it, which also takes the user off the
  // leaderboard. The account and its counts are kept.
  const removeUsername = async () => {
    setRemoving(true);
    setRemoveError(null);
    try {
      const newUser = await remote.putUser({ username: '' });
      setUser(newUser);
      await storage.sync.set('user', newUser);
      form.reset({ username: '' });
      setRemoveOpen(false);
    } catch {
      setRemoveError('Could not remove your username. Please try again later.');
    } finally {
      setRemoving(false);
    }
  };

  return (
    <Form {...form}>
      <form className="grid gap-4" onSubmit={onFormSubmit}>
        <FormField
          control={form.control}
          name="username"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Username</FormLabel>
              <div className="flex gap-2">
                <FormControl>
                  <Input placeholder="Username" {...field} />
                </FormControl>
                <Button
                  type="submit"
                  className="flex flex-row gap-1"
                  disabled={form.formState.isSubmitting}
                >
                  Save
                  {form.formState.isSubmitting && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  {form.formState.isSubmitSuccessful &&
                    !form.formState.errors.username && (
                      <CheckIcon className="mr-2 h-4 w-4" />
                    )}
                </Button>
                {user?.username && (
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="shrink-0 text-muted-foreground hover:text-destructive"
                    aria-label="Remove username"
                    title="Remove username"
                    onClick={openRemove}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
              <FormDescription>
                This is your public display name.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
      </form>
      <Dialog open={removeOpen} onOpenChange={onRemoveOpenChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove your username?</DialogTitle>
            <DialogDescription>
              You will no longer appear on the leaderboard. Your account and
              popped balloons are kept, and you can set a new username at any
              time.
            </DialogDescription>
          </DialogHeader>
          {removeError && (
            <p className="text-sm text-destructive">{removeError}</p>
          )}
          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onRemoveOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={removing}
              onClick={removeUsername}
            >
              {removing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Remove username
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Form>
  );
};

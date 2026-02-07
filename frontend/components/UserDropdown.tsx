'use client'

import React from 'react'
import {

  UserButton,
} from '@clerk/nextjs'
import { Cookie, Refrigerator } from 'lucide-react'

function UserDropdown() {
  return (
    <UserButton>
      <UserButton.MenuItems>
        <UserButton.Link
          labelIcon={<Cookie size={16} />}
          label='My Recipes'
          href='/recipes'
        />
        <UserButton.Link
          labelIcon={<Refrigerator size={16} />}
          label='My Pantry'
          href='/pantry'
        />
        <UserButton.Action label="manageAccount" />
      </UserButton.MenuItems>
    </UserButton>
  )
}

export default UserDropdown